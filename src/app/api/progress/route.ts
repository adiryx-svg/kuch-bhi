import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { caseSessions } from "@/db/schema";
import {
  attachSessionCookie,
  getOrCreateSession,
  hasSessionAccess,
  serializeProgress,
} from "@/lib/session";
import { isAccessCodeConfigured } from "@/lib/server-data";

export const dynamic = "force-dynamic";

const BoardCardSchema = z.object({
  id: z.string().min(1).max(64),
  kind: z.enum(["evidence", "suspect"]),
  refId: z.string().min(1).max(40),
  label: z.string().min(1).max(120),
  sublabel: z.string().max(120),
  x: z.number().finite().min(0).max(2000),
  y: z.number().finite().min(0).max(2000),
  tilt: z.number().finite().min(-8).max(8),
});

const StickyNoteSchema = z.object({
  id: z.string().min(1).max(64),
  text: z.string().max(1000),
  tone: z.enum(["parchment", "amber", "sage"]),
  x: z.number().finite().min(0).max(2000),
  y: z.number().finite().min(0).max(2000),
  tilt: z.number().finite().min(-8).max(8),
});

const ConnectionSchema = z.object({
  id: z.string().min(1).max(128),
  fromId: z.string().min(1).max(64),
  toId: z.string().min(1).max(64),
});

const ProgressPatchSchema = z.object({
  folderOpened: z.boolean().optional(),
  activeTab: z.number().int().min(0).max(9).optional(),
  examinedItems: z.array(z.string().regex(/^EV-\d{2}$/)).max(20).optional(),
  clearedSuspects: z
    .record(
      z.string().max(40),
      z.object({
        cleared: z.boolean(),
        reason: z.string().max(1200),
        updatedAt: z.string().max(64),
      })
    )
    .optional(),
  boardLayout: z
    .object({
      cards: z.array(BoardCardSchema).max(40),
      stickyNotes: z.array(StickyNoteSchema).max(40),
      connections: z.array(ConnectionSchema).max(80),
    })
    .optional(),
  timelineNotes: z.record(z.string().max(24), z.string().max(1000)).optional(),
  questionNotes: z.record(z.string().max(24), z.string().max(2000)).optional(),
  notebookText: z.string().max(15000).optional(),
});

export async function GET(request: Request) {
  try {
    const { session, isNew } = await getOrCreateSession();
    if (!hasSessionAccess(session)) {
      const res = NextResponse.json(
        {
          error: "A valid clearance code is required to inspect this dossier.",
          accessRequired: true,
        },
        { status: 401 }
      );
      if (isNew) attachSessionCookie(res, session.id, request);
      return res;
    }

    const res = NextResponse.json({
      progress: serializeProgress(session),
      accessRequired: isAccessCodeConfigured(),
    });
    res.headers.set("Cache-Control", "no-store");
    if (isNew) {
      attachSessionCookie(res, session.id, request);
    }
    return res;
  } catch (err) {
    console.error("GET /api/progress error:", err);
    return NextResponse.json(
      { error: "Unable to retrieve the case dossier from the Records Office." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const { session, isNew } = await getOrCreateSession();
    if (!hasSessionAccess(session)) {
      const res = NextResponse.json(
        {
          error: "A valid clearance code is required before saving dossier notes.",
          accessRequired: true,
        },
        { status: 401 }
      );
      if (isNew) attachSessionCookie(res, session.id, request);
      return res;
    }

    const body = await request.json().catch(() => null);
    const parsed = ProgressPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "The clerk could not file those notes; the entry format was irregular.",
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    // Note: solved, solvedAt, hintsOpened, accusationAttempts, and accessGranted
    // are intentionally server-authoritative and NEVER writable via PUT /api/progress.
    const safeTab =
      data.activeTab !== undefined
        ? data.activeTab === 9 && !session.solved
          ? 8
          : data.activeTab
        : session.activeTab;

    // Enforce "cleared" requires a non-empty reason ("State your evidence, not your feeling")
    let sanitizedCleared = session.clearedSuspects;
    if (data.clearedSuspects !== undefined) {
      sanitizedCleared = {};
      for (const [k, v] of Object.entries(data.clearedSuspects)) {
        const trimmedReason = v.reason.trim();
        sanitizedCleared[k] = {
          cleared: v.cleared && trimmedReason.length > 0,
          reason: v.reason,
          updatedAt: v.updatedAt,
        };
      }
    }

    const dedupedExamined =
      data.examinedItems !== undefined
        ? Array.from(new Set(data.examinedItems))
        : session.examinedItems;

    const [updated] = await db
      .update(caseSessions)
      .set({
        folderOpened: data.folderOpened ?? session.folderOpened,
        activeTab: safeTab,
        examinedItems: dedupedExamined,
        clearedSuspects: sanitizedCleared,
        boardLayout: data.boardLayout ?? session.boardLayout,
        timelineNotes: data.timelineNotes ?? session.timelineNotes,
        questionNotes: data.questionNotes ?? session.questionNotes,
        notebookText: data.notebookText ?? session.notebookText,
        updatedAt: new Date(),
      })
      .where(eq(caseSessions.id, session.id))
      .returning();

    const res = NextResponse.json({
      progress: serializeProgress(updated),
      savedAt: updated.updatedAt.toISOString(),
    });
    res.headers.set("Cache-Control", "no-store");
    if (isNew) {
      attachSessionCookie(res, session.id, request);
    }
    return res;
  } catch (err) {
    console.error("PUT /api/progress error:", err);
    return NextResponse.json(
      { error: "Unable to save your investigation notes at this moment." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { session, isNew } = await getOrCreateSession();
    if (!hasSessionAccess(session)) {
      const res = NextResponse.json(
        { error: "Clearance code required to reopen the dossier." },
        { status: 401 }
      );
      if (isNew) attachSessionCookie(res, session.id, request);
      return res;
    }

    const [reset] = await db
      .update(caseSessions)
      .set({
        folderOpened: false,
        activeTab: 0,
        examinedItems: [],
        clearedSuspects: {},
        boardLayout: { cards: [], stickyNotes: [], connections: [] },
        timelineNotes: {},
        questionNotes: {},
        notebookText: "",
        hintsOpened: {},
        accusationAttempts: [],
        solved: false,
        solvedAt: null,
        updatedAt: new Date(),
      })
      .where(eq(caseSessions.id, session.id))
      .returning();

    const res = NextResponse.json({
      progress: serializeProgress(reset),
      message: "The case folder has been resealed and returned to its original state.",
    });
    res.headers.set("Cache-Control", "no-store");
    if (isNew) {
      attachSessionCookie(res, session.id, request);
    }
    return res;
  } catch (err) {
    console.error("DELETE /api/progress error:", err);
    return NextResponse.json(
      { error: "Unable to reopen the dossier right now." },
      { status: 500 }
    );
  }
}
