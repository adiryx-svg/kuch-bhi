import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { and, eq, gt, lt } from "drizzle-orm";
import { db } from "@/db";
import { ensureTables } from "@/db/ensure";
import { accuseRateLimits, caseSessions } from "@/db/schema";
import {
  buildRevealedHints,
  countHintsUsed,
  isAccessCodeConfigured,
} from "./server-data";
import type { ProgressState } from "./types";

export const SESSION_COOKIE_NAME = "blackthorn_sid";
const SESSION_ID_RE = /^[a-f0-9]{32,64}$/;

// Rate limit: 5 attempts per 60 seconds, 15 per 15 minutes
const SHORT_WINDOW_MS = 60 * 1000;
const SHORT_WINDOW_MAX = 5;
const LONG_WINDOW_MS = 15 * 60 * 1000;
const LONG_WINDOW_MAX = 15;

export function generateSessionId(): string {
  return crypto.randomBytes(24).toString("hex");
}

export function shouldUseSecureCookie(request?: Request): boolean {
  if (!request) return false;
  const proto = request.headers.get("x-forwarded-proto");
  if (proto) {
    return proto.split(",")[0].trim().toLowerCase() === "https";
  }
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return false;
  }
}

export function attachSessionCookie(
  response: NextResponse,
  sessionId: string,
  request?: Request
): void {
  response.cookies.set(SESSION_COOKIE_NAME, sessionId, {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookie(request),
    path: "/",
    maxAge: 60 * 60 * 24 * 180, // 180 days so Detective Missi can resume anytime
  });
}

export type SessionRow = typeof caseSessions.$inferSelect;

export async function getOrCreateSession(): Promise<{
  session: SessionRow;
  isNew: boolean;
}> {
  await ensureTables();
  const cookieStore = await cookies();
  const rawId = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (rawId && SESSION_ID_RE.test(rawId)) {
    const existing = await db
      .select()
      .from(caseSessions)
      .where(eq(caseSessions.id, rawId))
      .limit(1);
    if (existing[0]) {
      return { session: existing[0], isNew: false };
    }
    // Cookie held an id not yet in DB (e.g. DB reset): honour it by inserting a clean row
    const [inserted] = await db
      .insert(caseSessions)
      .values({ id: rawId })
      .onConflictDoNothing()
      .returning();
    if (inserted) {
      return { session: inserted, isNew: false };
    }
    const retry = await db
      .select()
      .from(caseSessions)
      .where(eq(caseSessions.id, rawId))
      .limit(1);
    if (retry[0]) {
      return { session: retry[0], isNew: false };
    }
  }

  const newId = generateSessionId();
  const [created] = await db
    .insert(caseSessions)
    .values({ id: newId })
    .returning();
  return { session: created, isNew: true };
}

export async function readExistingSession(): Promise<SessionRow | null> {
  await ensureTables();
  const cookieStore = await cookies();
  const rawId = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawId || !SESSION_ID_RE.test(rawId)) return null;
  const rows = await db
    .select()
    .from(caseSessions)
    .where(eq(caseSessions.id, rawId))
    .limit(1);
  return rows[0] ?? null;
}

export function hasSessionAccess(session: SessionRow | null): boolean {
  if (!isAccessCodeConfigured()) return true;
  return Boolean(session?.accessGranted);
}

export function serializeProgress(session: SessionRow): ProgressState {
  const hintsOpened = session.hintsOpened ?? {};
  return {
    folderOpened: session.folderOpened,
    activeTab: session.activeTab,
    examinedItems: session.examinedItems ?? [],
    clearedSuspects: session.clearedSuspects ?? {},
    boardLayout: session.boardLayout ?? {
      cards: [],
      stickyNotes: [],
      connections: [],
    },
    timelineNotes: session.timelineNotes ?? {},
    questionNotes: session.questionNotes ?? {},
    notebookText: session.notebookText ?? "",
    hintsOpened,
    revealedHints: buildRevealedHints(hintsOpened),
    hintsUsedCount: countHintsUsed(hintsOpened),
    accusationAttempts: session.accusationAttempts ?? [],
    solved: session.solved,
    solvedAt: session.solvedAt ? session.solvedAt.toISOString() : null,
  };
}

export function timingSafeCompare(input: string, expected: string): boolean {
  const hashA = crypto.createHash("sha256").update(input, "utf8").digest();
  const hashB = crypto.createHash("sha256").update(expected, "utf8").digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function extractClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim().slice(0, 64);
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    return realIp.trim().slice(0, 64);
  }
  return "local";
}

export async function checkAndRecordAccuseRateLimit(
  sessionId: string,
  ip: string
): Promise<{ allowed: boolean; retryAfterSeconds: number; remaining: number }> {
  await ensureTables();
  const now = Date.now();
  const shortCutoff = new Date(now - SHORT_WINDOW_MS);
  const longCutoff = new Date(now - LONG_WINDOW_MS);

  // Prune stale rows periodically
  await db
    .delete(accuseRateLimits)
    .where(lt(accuseRateLimits.attemptedAt, longCutoff));

  const sessionKey = `sid:${sessionId}`;
  const ipKey = `ip:${ip}`;

  const [sessionRecent, ipRecent] = await Promise.all([
    db
      .select()
      .from(accuseRateLimits)
      .where(
        and(
          eq(accuseRateLimits.bucketKey, sessionKey),
          gt(accuseRateLimits.attemptedAt, longCutoff)
        )
      ),
    db
      .select()
      .from(accuseRateLimits)
      .where(
        and(
          eq(accuseRateLimits.bucketKey, ipKey),
          gt(accuseRateLimits.attemptedAt, longCutoff)
        )
      ),
  ]);

  const checkBucket = (rows: { attemptedAt: Date }[]) => {
    const shortRows = rows
      .filter((r) => r.attemptedAt.getTime() > shortCutoff.getTime())
      .sort((a, b) => a.attemptedAt.getTime() - b.attemptedAt.getTime());
    if (shortRows.length >= SHORT_WINDOW_MAX) {
      const oldest = shortRows[0].attemptedAt.getTime();
      const retry = Math.max(1, Math.ceil((oldest + SHORT_WINDOW_MS - now) / 1000));
      return { blocked: true, retry, remaining: 0 };
    }
    const sortedLong = [...rows].sort(
      (a, b) => a.attemptedAt.getTime() - b.attemptedAt.getTime()
    );
    if (sortedLong.length >= LONG_WINDOW_MAX) {
      const oldest = sortedLong[0].attemptedAt.getTime();
      const retry = Math.max(1, Math.ceil((oldest + LONG_WINDOW_MS - now) / 1000));
      return { blocked: true, retry, remaining: 0 };
    }
    return {
      blocked: false,
      retry: 0,
      remaining: Math.min(
        SHORT_WINDOW_MAX - shortRows.length - 1,
        LONG_WINDOW_MAX - sortedLong.length - 1
      ),
    };
  };

  const sCheck = checkBucket(sessionRecent);
  const iCheck = checkBucket(ipRecent);

  if (sCheck.blocked || iCheck.blocked) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(sCheck.retry, iCheck.retry),
      remaining: 0,
    };
  }

  const stamp = new Date(now);
  await db.insert(accuseRateLimits).values([
    { bucketKey: sessionKey, attemptedAt: stamp },
    { bucketKey: ipKey, attemptedAt: stamp },
  ]);

  return {
    allowed: true,
    retryAfterSeconds: 0,
    remaining: Math.max(0, Math.min(sCheck.remaining, iCheck.remaining)),
  };
}
