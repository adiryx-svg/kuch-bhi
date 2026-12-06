import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { caseSessions } from "@/db/schema";
import { getFullContent, getSecretData } from "@/lib/server-data";
import {
  attachSessionCookie,
  checkAndRecordAccuseRateLimit,
  extractClientIp,
  getOrCreateSession,
  hasSessionAccess,
} from "@/lib/session";
import type { AccusationAttempt, QuestionId } from "@/lib/types";

export const dynamic = "force-dynamic";

const QUESTION_ORDER: { id: QuestionId; number: number }[] = [
  { id: "who", number: 1 },
  { id: "weapon", number: 2 },
  { id: "motive", number: 3 },
  { id: "lockedRoom", number: 4 },
  { id: "poisonLink", number: 5 },
  { id: "stoppedWatch", number: 6 },
  { id: "julianInnocent", number: 7 },
];

const AccuseSchema = z.object({
  answers: z.object({
    who: z.string().min(1).max(80),
    weapon: z.string().min(1).max(80),
    motive: z.string().min(1).max(80),
    lockedRoom: z.string().min(1).max(80),
    poisonLink: z.string().min(1).max(80),
    stoppedWatch: z.string().min(1).max(80),
    julianInnocent: z.string().min(1).max(80),
  }),
  evidence: z.array(z.string().regex(/^EV-\d{2}$/)).max(15),
});

function formatQuestionNumbers(nums: number[]): string {
  if (nums.length === 1) return `question ${nums[0]}`;
  if (nums.length === 2) return `questions ${nums[0]} and ${nums[1]}`;
  return `questions ${nums.slice(0, -1).join(", ")}, and ${nums[nums.length - 1]}`;
}

export async function POST(request: Request) {
  try {
    const { session, isNew } = await getOrCreateSession();
    if (!hasSessionAccess(session)) {
      const res = NextResponse.json(
        { error: "Clearance code required before filing findings with the Records Office." },
        { status: 401 }
      );
      if (isNew) attachSessionCookie(res, session.id, request);
      return res;
    }

    const ip = extractClientIp(request);
    const limit = await checkAndRecordAccuseRateLimit(session.id, ip);
    if (!limit.allowed) {
      const res = NextResponse.json(
        {
          error: `The Records Office clerk declines to file another accusation so hastily. Review the dossier and return in ${limit.retryAfterSeconds} second${limit.retryAfterSeconds === 1 ? "" : "s"}.`,
          retryAfterSeconds: limit.retryAfterSeconds,
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(limit.retryAfterSeconds),
            "Cache-Control": "no-store",
          },
        }
      );
      if (isNew) attachSessionCookie(res, session.id, request);
      return res;
    }

    const body = await request.json().catch(() => null);
    const parsed = AccuseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            "Your statement is incomplete. Every one of the seven questions must carry a selected answer before the Inspector will read it.",
        },
        { status: 400 }
      );
    }

    const content = getFullContent();
    const validEvidenceIds = new Set(content.page4.items.map((item) => item.id));
    const chosenEvidence = Array.from(
      new Set(parsed.data.evidence.filter((id) => validEvidenceIds.has(id)))
    ).sort();

    // Grade strictly against server-only secret file; NEVER return expected answers
    const secret = getSecretData();
    const results = {} as Record<QuestionId, boolean>;
    const wrongNumbers: number[] = [];
    let correctCount = 0;

    for (const q of QUESTION_ORDER) {
      const ok = parsed.data.answers[q.id] === secret.answers[q.id];
      results[q.id] = ok;
      if (ok) {
        correctCount += 1;
      } else {
        wrongNumbers.push(q.number);
      }
    }

    const chosenSet = new Set(chosenEvidence);
    const missingCount = secret.requiredEvidence.filter(
      (reqId) => !chosenSet.has(reqId)
    ).length;

    let evidenceOk = false;
    let evidenceFeedback = "";
    if (chosenEvidence.length === 0) {
      evidenceFeedback =
        "No supporting exhibits were attached to your filing. Tick the evidence tags that establish your case.";
    } else if (chosenEvidence.length > secret.maxEvidenceCount) {
      evidenceFeedback = `You have bundled all ${chosenEvidence.length} exhibits without discrimination. Select the decisive records (no more than ${secret.maxEvidenceCount}) rather than the entire locker.`;
    } else if (missingCount > 0) {
      evidenceFeedback = `Your attached bundle omits ${missingCount} decisive exhibit${missingCount === 1 ? "" : "s"} required to substantiate the chain of deduction.`;
    } else {
      evidenceOk = true;
      evidenceFeedback =
        "Your attached exhibits cover the decisive links required by the Records Office.";
    }

    const allCorrect = wrongNumbers.length === 0 && evidenceOk;

    let message = "";
    if (allCorrect) {
      message =
        "The Inspector reads your dossier from first line to last, pauses over the ledger, the watch, and the duty book, and reaches for the sealing wax. Your findings are accepted. Case No. AH-1928-017 is hereby closed.";
    } else if (wrongNumbers.length === 0 && !evidenceOk) {
      message = `Your seven answers stand up well, Detective Missi, yet the Inspector cannot seal the warrant without the proper exhibits attached. ${evidenceFeedback}`;
    } else if (wrongNumbers.length === 1) {
      message = `The Inspector is not persuaded. Your reasoning on ${formatQuestionNumbers(wrongNumbers)} does not survive the evidence.${!evidenceOk ? ` Furthermore, ${evidenceFeedback.charAt(0).toLowerCase()}${evidenceFeedback.slice(1)}` : ""}`;
    } else if (wrongNumbers.length <= 3) {
      message = `The Inspector sets your folio down with a troubled frown. Your reasoning on ${formatQuestionNumbers(wrongNumbers)} does not survive the evidence.${!evidenceOk ? ` ${evidenceFeedback}` : ""}`;
    } else {
      message = `The Inspector returns your statement across the desk. Too many links fail scrutiny — revisit ${formatQuestionNumbers(wrongNumbers)} before filing again.${!evidenceOk ? ` ${evidenceFeedback}` : ""}`;
    }

    const previousAttempts = Array.isArray(session.accusationAttempts)
      ? session.accusationAttempts
      : [];

    const attempt: AccusationAttempt = {
      attemptNumber: previousAttempts.length + 1,
      timestamp: new Date().toISOString(),
      answers: parsed.data.answers,
      evidence: chosenEvidence,
      results,
      correctCount,
      totalQuestions: QUESTION_ORDER.length,
      evidenceOk,
      evidenceFeedback,
      allCorrect,
      message,
    };

    const nextAttempts = [...previousAttempts, attempt].slice(-30);
    const nowSolved = session.solved || allCorrect;
    const solvedAt =
      session.solvedAt ?? (allCorrect ? new Date() : null);

    await db
      .update(caseSessions)
      .set({
        accusationAttempts: nextAttempts,
        solved: nowSolved,
        solvedAt,
        updatedAt: new Date(),
      })
      .where(eq(caseSessions.id, session.id));

    const res = NextResponse.json({
      results,
      correctCount,
      totalQuestions: QUESTION_ORDER.length,
      evidenceOk,
      evidenceFeedback,
      allCorrect,
      solved: nowSolved,
      message,
      attempt,
      attempts: nextAttempts,
      remainingAttempts: limit.remaining,
    });
    res.headers.set("Cache-Control", "no-store");
    if (isNew) attachSessionCookie(res, session.id, request);
    return res;
  } catch (err) {
    console.error("POST /api/accuse error:", err);
    return NextResponse.json(
      { error: "The Records Office could not review your findings right now." },
      { status: 500 }
    );
  }
}
