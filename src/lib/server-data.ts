import "server-only";
import fs from "node:fs";
import path from "node:path";
import type {
  FullContentFile,
  HintsOpenedMap,
  PublicStoryContent,
  QuestionId,
  RevealedHintsMap,
  SolutionRecap,
  SuspectId,
} from "./types";

interface SecretFile {
  answers: Record<QuestionId, string>;
  requiredEvidence: string[];
  maxEvidenceCount: number;
  hints: Record<SuspectId, { "2": string; "3": string }>;
  solutionRecap: SolutionRecap;
}

const VALID_SUSPECT_IDS: readonly SuspectId[] = [
  "lady-beatrice",
  "julian-cross",
  "dr-marsh",
  "nora-finch",
  "thomas-reed",
  "mrs-bell",
  "arthur-pembroke",
];

let cachedContent: { mtimeMs: number; data: FullContentFile } | null = null;
let cachedSecret: { mtimeMs: number; data: SecretFile } | null = null;

export function getFullContent(): FullContentFile {
  const filePath = path.resolve(process.cwd(), "content.json");
  const stat = fs.statSync(filePath);
  if (cachedContent && cachedContent.mtimeMs === stat.mtimeMs) {
    return cachedContent.data;
  }
  const raw = fs.readFileSync(filePath, "utf-8");
  const data = JSON.parse(raw) as FullContentFile;
  cachedContent = { mtimeMs: stat.mtimeMs, data };
  return data;
}

/** Returns ONLY public story content (Pages 0-6, Page 7 envelope shells, and accusation prompts).
 *  Tier 1 hints are served via POST /api/hint when the envelope is unsealed.
 *  Tier 2-3 hints and answer key are strictly in server/secret.json and NEVER returned here.
 *  Page 8 closing text is returned only via GET /api/final after solving. */
export function getPublicStoryContent(): PublicStoryContent {
  const full = getFullContent();
  return {
    meta: full.meta,
    page0: full.page0,
    page1: full.page1,
    page2: full.page2,
    page3: full.page3,
    page4: full.page4,
    page5: full.page5,
    page6: full.page6,
    page7: {
      heading: full.page7.heading,
      suspectOrder: full.page2.suspects.map((s) => ({
        id: s.id,
        displayName: s.displayName,
        number: s.number,
        role: s.role,
      })),
    },
    accusationForm: full.accusationForm,
  };
}

export function getSecretData(): SecretFile {
  const configured = process.env.SECRET_FILE_PATH?.trim();
  const filePath = !configured
    ? path.join(process.cwd(), "server", "secret.json")
    : path.isAbsolute(configured)
      ? configured
      : path.resolve(/*turbopackIgnore: true*/ process.cwd(), configured);
  const stat = fs.statSync(/*turbopackIgnore: true*/ filePath);
  if (cachedSecret && cachedSecret.mtimeMs === stat.mtimeMs) {
    return cachedSecret.data;
  }
  const raw = fs.readFileSync(filePath, "utf-8");
  const data = JSON.parse(raw) as SecretFile;
  cachedSecret = { mtimeMs: stat.mtimeMs, data };
  return data;
}

export function isValidSuspectId(value: string): value is SuspectId {
  return (VALID_SUSPECT_IDS as readonly string[]).includes(value);
}

export function getHintText(suspectId: SuspectId, tier: 1 | 2 | 3): string {
  if (tier === 1) {
    const content = getFullContent();
    return content.page7.tier1Hints[suspectId];
  }
  const secret = getSecretData();
  return secret.hints[suspectId][String(tier) as "2" | "3"];
}

export function buildRevealedHints(opened: HintsOpenedMap): RevealedHintsMap {
  const revealed: RevealedHintsMap = {};
  for (const [suspectId, tiers] of Object.entries(opened)) {
    if (!isValidSuspectId(suspectId) || !Array.isArray(tiers)) continue;
    const map: Record<string, string> = {};
    for (const tier of tiers) {
      if (tier === 1 || tier === 2 || tier === 3) {
        map[String(tier)] = getHintText(suspectId, tier);
      }
    }
    if (Object.keys(map).length > 0) {
      revealed[suspectId] = map;
    }
  }
  return revealed;
}

export function countHintsUsed(opened: HintsOpenedMap): number {
  let count = 0;
  for (const tiers of Object.values(opened)) {
    if (Array.isArray(tiers)) {
      count += new Set(tiers.filter((t) => t === 1 || t === 2 || t === 3)).size;
    }
  }
  return count;
}

export function getPersonalMessage(): string {
  const msg = process.env.PERSONAL_MESSAGE;
  if (typeof msg === "string" && msg.trim().length > 0) {
    return msg;
  }
  return "[ADD YOUR PERSONAL MESSAGE HERE]";
}

export function isAccessCodeConfigured(): boolean {
  return Boolean(process.env.ACCESS_CODE && process.env.ACCESS_CODE.trim().length > 0);
}

export function getConfiguredAccessCode(): string {
  return (process.env.ACCESS_CODE || "").trim();
}
