import { NextResponse } from "next/server";
import {
  countHintsUsed,
  getFullContent,
  getPersonalMessage,
  getSecretData,
} from "@/lib/server-data";
import { hasSessionAccess, readExistingSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await readExistingSession();
    if (!session || !hasSessionAccess(session) || !session.solved) {
      return NextResponse.json(
        {
          error:
            "The sealed closing folio remains locked at the Ashcombe Police Records Office until all findings are proven.",
        },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }

    const content = getFullContent();
    const secret = getSecretData();

    return NextResponse.json(
      {
        page8: content.page8,
        personalMessage: getPersonalMessage(),
        hintsUsedCount: countHintsUsed(session.hintsOpened ?? {}),
        attemptCount: Array.isArray(session.accusationAttempts)
          ? session.accusationAttempts.length
          : 0,
        solvedAt: session.solvedAt ? session.solvedAt.toISOString() : null,
        solutionRecap: secret.solutionRecap,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("GET /api/final error:", err);
    return NextResponse.json(
      { error: "Unable to unseal the closing folio at this moment." },
      { status: 500 }
    );
  }
}
