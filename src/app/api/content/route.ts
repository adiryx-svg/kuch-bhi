import { NextResponse } from "next/server";
import { getPublicStoryContent } from "@/lib/server-data";
import {
  attachSessionCookie,
  getOrCreateSession,
  hasSessionAccess,
} from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { session, isNew } = await getOrCreateSession();
    if (!hasSessionAccess(session)) {
      const res = NextResponse.json(
        { error: "Clearance code required before opening the case file." },
        { status: 401 }
      );
      if (isNew) attachSessionCookie(res, session.id, request);
      return res;
    }

    const res = NextResponse.json(
      { content: getPublicStoryContent() },
      { headers: { "Cache-Control": "no-store" } }
    );
    if (isNew) attachSessionCookie(res, session.id, request);
    return res;
  } catch (err) {
    console.error("GET /api/content error:", err);
    return NextResponse.json(
      { error: "Unable to pull the dossier from the Ashcombe shelves." },
      { status: 500 }
    );
  }
}
