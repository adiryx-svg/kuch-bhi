import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { caseSessions } from "@/db/schema";
import {
  buildRevealedHints,
  countHintsUsed,
  getHintText,
  isValidSuspectId,
} from "@/lib/server-data";
import {
  attachSessionCookie,
  getOrCreateSession,
  hasSessionAccess,
} from "@/lib/session";

export const dynamic = "force-dynamic";

const HintRequestSchema = z.object({
  suspectId: z.string().min(1).max(40),
  tier: z.union([z.literal(1), z.literal(2), z.literal(3)]),
});

export async function POST(request: Request) {
  try {
    const { session, isNew } = await getOrCreateSession();
    if (!hasSessionAccess(session)) {
      const res = NextResponse.json(
        { error: "Clearance code required before consulting the Inspector's envelopes." },
        { status: 401 }
      );
      if (isNew) attachSessionCookie(res, session.id, request);
      return res;
    }

    const body = await request.json().catch(() => null);
    const parsed = HintRequestSchema.safeParse(body);
    if (!parsed.success || !isValidSuspectId(parsed.data.suspectId)) {
      return NextResponse.json(
        { error: "No sealed envelope matches that person of interest and tier." },
        { status: 400 }
      );
    }

    const { suspectId, tier } = parsed.data;
    const currentMap = { ...(session.hintsOpened ?? {}) };
    const openedForSuspect = Array.isArray(currentMap[suspectId])
      ? [...currentMap[suspectId]]
      : [];

    if (tier > 1 && !openedForSuspect.includes(tier - 1)) {
      const res = NextResponse.json(
        {
          error: `Envelope ${tier} remains sealed. Unseal Envelope ${tier - 1} for this person of interest first.`,
        },
        { status: 403 }
      );
      if (isNew) attachSessionCookie(res, session.id, request);
      return res;
    }

    const alreadyOpened = openedForSuspect.includes(tier);
    if (!alreadyOpened) {
      openedForSuspect.push(tier);
      openedForSuspect.sort((a, b) => a - b);
      currentMap[suspectId] = openedForSuspect;

      await db
        .update(caseSessions)
        .set({
          hintsOpened: currentMap,
          updatedAt: new Date(),
        })
        .where(eq(caseSessions.id, session.id));
    }

    const text = getHintText(suspectId, tier);
    const res = NextResponse.json({
      suspectId,
      tier,
      text,
      alreadyOpened,
      hintsOpened: currentMap,
      revealedHints: buildRevealedHints(currentMap),
      hintsUsedCount: countHintsUsed(currentMap),
    });
    res.headers.set("Cache-Control", "no-store");
    if (isNew) attachSessionCookie(res, session.id, request);
    return res;
  } catch (err) {
    console.error("POST /api/hint error:", err);
    return NextResponse.json(
      { error: "The Inspector's envelope could not be unsealed at this moment." },
      { status: 500 }
    );
  }
}
