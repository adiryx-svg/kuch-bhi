import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { caseSessions } from "@/db/schema";
import {
  getConfiguredAccessCode,
  isAccessCodeConfigured,
} from "@/lib/server-data";
import {
  attachSessionCookie,
  extractClientIp,
  getOrCreateSession,
  hasSessionAccess,
  timingSafeCompare,
} from "@/lib/session";
import { accuseRateLimits } from "@/db/schema";
import { and, gt } from "drizzle-orm";

export const dynamic = "force-dynamic";

const AccessSchema = z.object({
  code: z.string().trim().min(1, "Please enter the clearance code.").max(128),
});

export async function GET(request: Request) {
  try {
    const required = isAccessCodeConfigured();
    const { session, isNew } = await getOrCreateSession();
    const granted = hasSessionAccess(session);
    const res = NextResponse.json({ required, granted });
    if (isNew) {
      attachSessionCookie(res, session.id, request);
    }
    return res;
  } catch (err) {
    console.error("GET /api/access error:", err);
    return NextResponse.json(
      { error: "The Records Office desk could not verify clearance at this moment." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const required = isAccessCodeConfigured();
    const { session, isNew } = await getOrCreateSession();

    if (!required) {
      const res = NextResponse.json({ required: false, granted: true });
      if (isNew) attachSessionCookie(res, session.id, request);
      return res;
    }

    const ip = extractClientIp(request);
    const bucketKey = `access:${ip}`;
    const cutoff = new Date(Date.now() - 5 * 60 * 1000);
    const recent = await db
      .select()
      .from(accuseRateLimits)
      .where(
        and(
          eq(accuseRateLimits.bucketKey, bucketKey),
          gt(accuseRateLimits.attemptedAt, cutoff)
        )
      );

    if (recent.length >= 12) {
      return NextResponse.json(
        {
          granted: false,
          error:
            "Too many unsuccessful clearance entries. Wait a few minutes before presenting another code to the desk clerk.",
        },
        { status: 429, headers: { "Retry-After": "120" } }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = AccessSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { granted: false, error: "Please enter the desk clearance code." },
        { status: 400 }
      );
    }

    const expected = getConfiguredAccessCode();
    if (!timingSafeCompare(parsed.data.code, expected)) {
      await db.insert(accuseRateLimits).values({ bucketKey });
      const res = NextResponse.json(
        {
          granted: false,
          error:
            "That code does not match the Ashcombe Records Office register. Check your dispatch slip and try again.",
        },
        { status: 403 }
      );
      if (isNew) attachSessionCookie(res, session.id, request);
      return res;
    }

    await db
      .update(caseSessions)
      .set({ accessGranted: true, updatedAt: new Date() })
      .where(eq(caseSessions.id, session.id));

    const res = NextResponse.json({ required: true, granted: true });
    attachSessionCookie(res, session.id, request);
    return res;
  } catch (err) {
    console.error("POST /api/access error:", err);
    return NextResponse.json(
      { error: "The Records Office could not process your clearance slip." },
      { status: 500 }
    );
  }
}
