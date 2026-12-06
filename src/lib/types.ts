export type SuspectId =
  | "lady-beatrice"
  | "julian-cross"
  | "dr-marsh"
  | "nora-finch"
  | "thomas-reed"
  | "mrs-bell"
  | "arthur-pembroke";

export type QuestionId =
  | "who"
  | "weapon"
  | "motive"
  | "lockedRoom"
  | "poisonLink"
  | "stoppedWatch"
  | "julianInnocent";

export interface InterviewLine {
  speaker: string;
  text: string;
}

export interface SuspectProfile {
  id: SuspectId;
  number: string;
  name: string;
  displayName: string;
  age: number;
  role: string;
  titleLine: string;
  summary: string;
  apparentMotive: string | null;
  alibi: string;
  secretLabel: string;
  knownSecret: string;
  interviewHeading: string;
  interview: InterviewLine[];
}

export interface WitnessStatement {
  id: string;
  suspectId: SuspectId;
  witness: string;
  style: "handwritten" | "typewritten";
  folio: string;
  text: string;
}

export interface EvidenceItem {
  id: string;
  title: string;
  artefactType: string;
  tagLabel: string;
  special?: "raking-light" | "magnifier" | "charred";
  fragment?: string;
  text: string;
}

export interface TimelineEntry {
  id: string;
  time: string;
  event: string;
}

export interface NotesQuestion {
  number: number;
  id: string;
  text: string;
}

export interface NotesGroup {
  title: string;
  questions: NotesQuestion[];
}

export interface AccusationOption {
  id: string;
  label: string;
}

export interface AccusationQuestion {
  id: QuestionId;
  number: number;
  prompt: string;
  options: AccusationOption[];
}

/** Public story content sent to the browser BEFORE the case is solved.
 *  Strictly excludes tier 2-3 hints, page 8 closing text, and all answer-key data. */
export interface PublicStoryContent {
  meta: {
    title: string;
    subtitle: string;
    dateline: string;
    caseNumber: string;
    investigator: string;
    office: string;
  };
  page0: {
    heading: string;
    classification: string;
    classificationStamp: string;
    to: string;
    paragraphs: string[];
    rulesHeading: string;
    rules: string[];
    closing: string;
    signature: string;
  };
  page1: {
    heading: string;
    headerLine: string;
    caseNo: string;
    location: string;
    date: string;
    victim: string;
    discoveryHeading: string;
    discovery: string;
    roomHeading: string;
    roomItems: string[];
    medicalHeading: string;
    medical: string;
    conditionsHeading: string;
    conditions: string;
    conclusionHeading: string;
    conclusion: string;
  };
  page2: {
    heading: string;
    suspects: SuspectProfile[];
  };
  page3: {
    heading: string;
    statements: WitnessStatement[];
  };
  page4: {
    heading: string;
    items: EvidenceItem[];
  };
  page5: {
    heading: string;
    entries: TimelineEntry[];
  };
  page6: {
    heading: string;
    groups: NotesGroup[];
    reminder: string;
  };
  page7: {
    heading: string;
    suspectOrder: { id: SuspectId; displayName: string; number: string; role: string }[];
  };
  accusationForm: {
    title: string;
    subtitle: string;
    questions: AccusationQuestion[];
  };
}

export interface FullContentFile extends Omit<PublicStoryContent, "page7"> {
  page7: {
    heading: string;
    tier1Hints: Record<SuspectId, string>;
  };
  page8: {
    heading: string;
    dateline: string;
    paragraphs: string[];
    personalMessageHeading: string;
    statusLine: string;
  };
}

export interface ClearedSuspectEntry {
  cleared: boolean;
  reason: string;
  updatedAt: string;
}

export type ClearedSuspectMap = Record<string, ClearedSuspectEntry>;

export interface BoardCard {
  id: string; // e.g. "ev:EV-01" or "sus:lady-beatrice"
  kind: "evidence" | "suspect";
  refId: string;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  tilt: number;
}

export interface StickyNote {
  id: string; // e.g. "note:abc123"
  text: string;
  tone: "parchment" | "amber" | "sage";
  x: number;
  y: number;
  tilt: number;
}

export interface BoardConnection {
  id: string;
  fromId: string;
  toId: string;
}

export interface BoardLayout {
  cards: BoardCard[];
  stickyNotes: StickyNote[];
  connections: BoardConnection[];
}

export type HintsOpenedMap = Record<string, number[]>;
export type RevealedHintsMap = Record<string, Record<string, string>>;

export interface AccusationAttempt {
  attemptNumber: number;
  timestamp: string;
  answers: Record<QuestionId, string>;
  evidence: string[];
  results: Record<QuestionId, boolean>;
  correctCount: number;
  totalQuestions: number;
  evidenceOk: boolean;
  evidenceFeedback: string;
  allCorrect: boolean;
  message: string;
}

export interface ProgressState {
  folderOpened: boolean;
  activeTab: number;
  examinedItems: string[];
  clearedSuspects: ClearedSuspectMap;
  boardLayout: BoardLayout;
  timelineNotes: Record<string, string>;
  questionNotes: Record<string, string>;
  notebookText: string;
  hintsOpened: HintsOpenedMap;
  revealedHints: RevealedHintsMap;
  hintsUsedCount: number;
  accusationAttempts: AccusationAttempt[];
  solved: boolean;
  solvedAt: string | null;
}

export interface SolutionRecap {
  culpritMethodMotive: {
    heading: string;
    culprit: string;
    method: string;
    aftermath: string;
  };
  threeReversals: {
    title: string;
    text: string;
  }[];
  chainOfDeduction: {
    step: string;
    text: string;
  }[];
  clearedSuspects: {
    name: string;
    suspicious: string;
    innocent: string;
  }[];
}

export interface FinalPayload {
  page8: FullContentFile["page8"];
  personalMessage: string;
  hintsUsedCount: number;
  attemptCount: number;
  solvedAt: string | null;
  solutionRecap: SolutionRecap;
}
