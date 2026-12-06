import React from "react";
import { CaseFileApp } from "@/components/CaseFileApp";
import {
  getPublicStoryContent,
  isAccessCodeConfigured,
} from "@/lib/server-data";
import {
  hasSessionAccess,
  readExistingSession,
  serializeProgress,
} from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const accessRequired = isAccessCodeConfigured();
  let session = null;

  try {
    session = await readExistingSession();
  } catch {
    // Allow rendering closed folder even if DB is still waking up; client syncs via /api/progress
    session = null;
  }

  const accessGranted = hasSessionAccess(session);
  const initialContent = accessGranted ? getPublicStoryContent() : null;
  const initialProgress =
    accessGranted && session ? serializeProgress(session) : null;

  return (
    <CaseFileApp
      initialAccessRequired={accessRequired}
      initialAccessGranted={accessGranted}
      initialContent={initialContent}
      initialProgress={initialProgress}
    />
  );
}
