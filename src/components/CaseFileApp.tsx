"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FolderClosed,
  LayoutGrid,
  Lock,
  Printer,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import type {
  BoardCard,
  BoardLayout,
  EvidenceItem,
  FinalPayload,
  ProgressState,
  PublicStoryContent,
  QuestionId,
  SuspectId,
  SuspectProfile,
} from "@/lib/types";
import { playPaperRustle } from "@/lib/sound";
import { ClosedFolderLanding } from "./ClosedFolderLanding";
import { BriefingTab, CrimeSceneTab } from "./tabs/BriefingAndReportTabs";
import {
  SuspectsTab,
  WitnessStatementsTab,
} from "./tabs/SuspectsAndStatementsTabs";
import { EvidenceRoomTab } from "./tabs/EvidenceRoomTab";
import {
  InvestigatorsNotesTab,
  TimelineTab,
} from "./tabs/TimelineAndNotesTabs";
import { HintsTab } from "./tabs/HintsTab";
import {
  AccusationTab,
  CaseClosedTab,
} from "./tabs/AccusationAndFinalTabs";
import { InvestigatorsBoardDrawer } from "./InvestigatorsBoardDrawer";
import { PrintableDossier } from "./PrintableDossier";

const LOCAL_STORAGE_KEY = "blackthorn_ah1928_progress_v1";

const DEFAULT_PROGRESS: ProgressState = {
  folderOpened: false,
  activeTab: 0,
  examinedItems: [],
  clearedSuspects: {},
  boardLayout: { cards: [], stickyNotes: [], connections: [] },
  timelineNotes: {},
  questionNotes: {},
  notebookText: "",
  hintsOpened: {},
  revealedHints: {},
  hintsUsedCount: 0,
  accusationAttempts: [],
  solved: false,
  solvedAt: null,
};

interface TabDef {
  index: number;
  num: string;
  shortLabel: string;
  fullLabel: string;
  tint: string;
}

const TABS: TabDef[] = [
  { index: 0, num: "0", shortLabel: "Briefing", fullLabel: "Tab 0 — Case Briefing", tint: "bg-[#e9d9b4]" },
  { index: 1, num: "1", shortLabel: "Scene", fullLabel: "Tab 1 — Crime Scene Report", tint: "bg-[#e1cfa4]" },
  { index: 2, num: "2", shortLabel: "Suspects", fullLabel: "Tab 2 — Suspect Profiles", tint: "bg-[#eadbb8]" },
  { index: 3, num: "3", shortLabel: "Statements", fullLabel: "Tab 3 — Witness Statements", tint: "bg-[#dfcca0]" },
  { index: 4, num: "4", shortLabel: "Evidence", fullLabel: "Tab 4 — Evidence Room", tint: "bg-[#e8d7b0]" },
  { index: 5, num: "5", shortLabel: "Timeline", fullLabel: "Tab 5 — Official Timeline", tint: "bg-[#e0cda2]" },
  { index: 6, num: "6", shortLabel: "Notes", fullLabel: "Tab 6 — Investigator's Notes", tint: "bg-[#eadbb8]" },
  { index: 7, num: "7", shortLabel: "Hints", fullLabel: "Tab 7 — Hints", tint: "bg-[#ddca9e]" },
  { index: 8, num: "8", shortLabel: "Accuse", fullLabel: "Tab 8 — Make Your Accusation", tint: "bg-[#e4c8b6]" },
  { index: 9, num: "★", shortLabel: "Closed", fullLabel: "Final — Case Closed", tint: "bg-[#cfdccb]" },
];

interface CaseFileAppProps {
  initialAccessRequired: boolean;
  initialAccessGranted: boolean;
  initialContent: PublicStoryContent | null;
  initialProgress: ProgressState | null;
}

export function CaseFileApp({
  initialAccessRequired,
  initialAccessGranted,
  initialContent,
  initialProgress,
}: CaseFileAppProps) {
  const [accessRequired] = useState(initialAccessRequired);
  const [accessGranted, setAccessGranted] = useState(initialAccessGranted);
  const [content, setContent] = useState<PublicStoryContent | null>(
    initialContent
  );
  const [progress, setProgress] = useState<ProgressState>(
    initialProgress ?? DEFAULT_PROGRESS
  );
  const [hasSeenBriefing, setHasSeenBriefing] = useState(
    Boolean(initialProgress?.folderOpened)
  );
  const [boardOpen, setBoardOpen] = useState(false);
  const [selectedEvidenceId, setSelectedEvidenceId] = useState<string | null>(
    null
  );
  const [soundEnabled, setSoundEnabled] = useState(false); // off by default per spec
  const [saveStatus, setSaveStatus] = useState<
    "idle" | "saving" | "saved" | "offline"
  >("idle");
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [finalData, setFinalData] = useState<FinalPayload | null>(null);
  const [finalLoading, setFinalLoading] = useState(false);
  const [finalError, setFinalError] = useState<string | null>(null);
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);

  const saveTimerRef = useRef<number | null>(null);
  const pendingStateRef = useRef<ProgressState | null>(null);
  const tabButtonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Persist offline backup in localStorage whenever progress updates
  const writeLocalBackup = useCallback((state: ProgressState) => {
    try {
      const safeBackup = {
        folderOpened: state.folderOpened,
        activeTab: state.activeTab,
        examinedItems: state.examinedItems,
        clearedSuspects: state.clearedSuspects,
        boardLayout: state.boardLayout,
        timelineNotes: state.timelineNotes,
        questionNotes: state.questionNotes,
        notebookText: state.notebookText,
      };
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(safeBackup));
    } catch {
      // Ignore quota / privacy mode errors
    }
  }, []);

  // On mount, ensure an httpOnly session cookie is issued and sync offline fallback if server was unreachable
  useEffect(() => {
    if (!accessGranted) return;
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/progress", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { progress: ProgressState };
        if (!active || !data.progress) return;
        setProgress(data.progress);
        writeLocalBackup(data.progress);
      } catch {
        // Offline fallback from localStorage
        try {
          const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
          if (raw && active) {
            const local = JSON.parse(raw) as Partial<ProgressState>;
            setProgress((prev) => ({ ...prev, ...local }));
            setSaveStatus("offline");
          }
        } catch {
          // ignore
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [accessGranted, writeLocalBackup]);

  const flushSave = useCallback(async (stateToSave: ProgressState) => {
    setSaveStatus("saving");
    writeLocalBackup(stateToSave);
    try {
      const res = await fetch("/api/progress", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          folderOpened: stateToSave.folderOpened,
          activeTab: stateToSave.activeTab,
          examinedItems: stateToSave.examinedItems,
          clearedSuspects: stateToSave.clearedSuspects,
          boardLayout: stateToSave.boardLayout,
          timelineNotes: stateToSave.timelineNotes,
          questionNotes: stateToSave.questionNotes,
          notebookText: stateToSave.notebookText,
        }),
      });
      if (!res.ok) {
        setSaveStatus("offline");
        return;
      }
      setSaveStatus("saved");
    } catch {
      setSaveStatus("offline");
    }
  }, [writeLocalBackup]);

  const scheduleSave = useCallback(
    (nextState: ProgressState, immediate = false) => {
      pendingStateRef.current = nextState;
      writeLocalBackup(nextState);
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      if (immediate) {
        void flushSave(nextState);
      } else {
        setSaveStatus("saving");
        saveTimerRef.current = window.setTimeout(() => {
          saveTimerRef.current = null;
          if (pendingStateRef.current) {
            void flushSave(pendingStateRef.current);
          }
        }, 420);
      }
    },
    [flushSave, writeLocalBackup]
  );

  const updateProgress = useCallback(
    (
      updater: (prev: ProgressState) => ProgressState,
      options?: { immediate?: boolean }
    ) => {
      setProgress((prev) => {
        const next = updater(prev);
        scheduleSave(next, Boolean(options?.immediate));
        return next;
      });
    },
    [scheduleSave]
  );

  // Fetch /api/final only after the case is solved
  const loadFinalFolio = useCallback(async () => {
    setFinalLoading(true);
    setFinalError(null);
    try {
      const res = await fetch("/api/final", { cache: "no-store" });
      if (!res.ok) {
        const err = (await res.json().catch(() => null)) as { error?: string } | null;
        setFinalError(
          err?.error ||
            "The sealed closing folio remains locked until all findings are proven."
        );
        setFinalLoading(false);
        return;
      }
      const data = (await res.json()) as FinalPayload;
      setFinalData(data);
    } catch {
      setFinalError("Unable to reach the Ashcombe Police Records Office vault.");
    } finally {
      setFinalLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!progress.solved || progress.activeTab !== 9 || finalData) return;
    let active = true;
    fetch("/api/final", { cache: "no-store" })
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          const err = (await res.json().catch(() => null)) as { error?: string } | null;
          setFinalError(
            err?.error ||
              "The sealed closing folio remains locked until all findings are proven."
          );
          return;
        }
        const data = (await res.json()) as FinalPayload;
        setFinalData(data);
        setFinalError(null);
      })
      .catch(() => {
        if (active) {
          setFinalError("Unable to reach the Ashcombe Police Records Office vault.");
        }
      });
    return () => {
      active = false;
    };
  }, [progress.solved, progress.activeTab, finalData]);

  // Escape closes Board drawer or reset modal
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (resetConfirmOpen) setResetConfirmOpen(false);
        else if (boardOpen) setBoardOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [boardOpen, resetConfirmOpen]);

  const handleUnlockAccess = async (code: string) => {
    try {
      const res = await fetch("/api/access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        granted?: boolean;
        error?: string;
      };
      if (!res.ok || !data.granted) {
        return {
          ok: false,
          error:
            data.error ||
            "That code does not match the Ashcombe Records Office register.",
        };
      }
      const [contentRes, progRes] = await Promise.all([
        fetch("/api/content", { cache: "no-store" }),
        fetch("/api/progress", { cache: "no-store" }),
      ]);
      if (contentRes.ok) {
        const cJson = (await contentRes.json()) as {
          content: PublicStoryContent;
        };
        setContent(cJson.content);
      }
      if (progRes.ok) {
        const pJson = (await progRes.json()) as { progress: ProgressState };
        setProgress(pJson.progress);
      }
      setAccessGranted(true);
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: "Unable to verify clearance code with the Records Office.",
      };
    }
  };

  const handleOpenFolder = () => {
    if (soundEnabled) playPaperRustle();
    updateProgress((p) => ({ ...p, folderOpened: true }), { immediate: true });
  };

  const handleCloseFolder = () => {
    if (soundEnabled) playPaperRustle();
    updateProgress((p) => ({ ...p, folderOpened: false }), { immediate: true });
  };

  const handleSelectTab = (index: number) => {
    if (index === 9 && !progress.solved) {
      setLockedNotice(
        "The Case Closed folio remains sealed until your findings in Tab 8 are accepted by the Inspector."
      );
      window.setTimeout(() => setLockedNotice(null), 4200);
      return;
    }
    setLockedNotice(null);
    if (soundEnabled && index !== progress.activeTab) {
      playPaperRustle();
    }
    updateProgress((p) => ({ ...p, activeTab: index }), { immediate: true });
  };

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const maxTab = progress.solved ? 9 : 8;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = idx >= maxTab ? 0 : idx + 1;
      handleSelectTab(next);
      tabButtonRefs.current[next]?.focus();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = idx <= 0 ? maxTab : idx - 1;
      handleSelectTab(prev);
      tabButtonRefs.current[prev]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      handleSelectTab(0);
      tabButtonRefs.current[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      handleSelectTab(maxTab);
      tabButtonRefs.current[maxTab]?.focus();
    }
  };

  const handleMarkBriefingSeen = useCallback(() => {
    setHasSeenBriefing(true);
  }, []);

  const handleToggleExamined = (evId: string) => {
    updateProgress(
      (p) => {
        const exists = p.examinedItems.includes(evId);
        return {
          ...p,
          examinedItems: exists
            ? p.examinedItems.filter((x) => x !== evId)
            : [...p.examinedItems, evId].sort(),
        };
      },
      { immediate: true }
    );
  };

  const pinnedCardIds = useMemo(
    () => new Set(progress.boardLayout.cards.map((c) => c.id)),
    [progress.boardLayout.cards]
  );

  const toggleBoardCard = (cardInput: Omit<BoardCard, "x" | "y" | "tilt">) => {
    updateProgress(
      (p) => {
        const exists = p.boardLayout.cards.some((c) => c.id === cardInput.id);
        if (exists) {
          return {
            ...p,
            boardLayout: {
              ...p.boardLayout,
              cards: p.boardLayout.cards.filter((c) => c.id !== cardInput.id),
              connections: p.boardLayout.connections.filter(
                (conn) =>
                  conn.fromId !== cardInput.id && conn.toId !== cardInput.id
              ),
            },
          };
        }
        const n = p.boardLayout.cards.length;
        const col = n % 4;
        const row = Math.floor(n / 4) % 3;
        const tilts = [-1.2, 0.9, -0.7, 1.3, -1.0, 0.6];
        const newCard: BoardCard = {
          ...cardInput,
          x: 36 + col * 206 + (row % 2) * 18,
          y: 34 + row * 158,
          tilt: tilts[n % tilts.length],
        };
        return {
          ...p,
          boardLayout: {
            ...p.boardLayout,
            cards: [...p.boardLayout.cards, newCard],
          },
        };
      },
      { immediate: true }
    );
  };

  const handleTogglePinEvidence = (item: EvidenceItem) => {
    toggleBoardCard({
      id: `ev:${item.id}`,
      kind: "evidence",
      refId: item.id,
      label: item.title,
      sublabel: item.tagLabel,
    });
  };

  const handleTogglePinSuspect = (suspect: SuspectProfile) => {
    toggleBoardCard({
      id: `sus:${suspect.id}`,
      kind: "suspect",
      refId: suspect.id,
      label: suspect.displayName,
      sublabel: `${suspect.role}, ${suspect.age}`,
    });
  };

  const handleUpdateCleared = (
    suspectId: string,
    cleared: boolean,
    reason: string
  ) => {
    updateProgress(
      (p) => ({
        ...p,
        clearedSuspects: {
          ...p.clearedSuspects,
          [suspectId]: {
            cleared: cleared && reason.trim().length > 0,
            reason,
            updatedAt: new Date().toISOString(),
          },
        },
      }),
      { immediate: true }
    );
  };

  const handleChangeBoardLayout = (next: BoardLayout) => {
    updateProgress((p) => ({ ...p, boardLayout: next }));
  };

  const handleChangeTimelineNote = (entryId: string, value: string) => {
    updateProgress((p) => ({
      ...p,
      timelineNotes: { ...p.timelineNotes, [entryId]: value },
    }));
  };

  const handleChangeQuestionNote = (questionId: string, value: string) => {
    updateProgress((p) => ({
      ...p,
      questionNotes: { ...p.questionNotes, [questionId]: value },
    }));
  };

  const handleChangeNotebook = (value: string) => {
    updateProgress((p) => ({ ...p, notebookText: value }));
  };

  const handleRequestHint = async (suspectId: SuspectId, tier: 1 | 2 | 3) => {
    try {
      const res = await fetch("/api/hint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ suspectId, tier }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        hintsOpened?: ProgressState["hintsOpened"];
        revealedHints?: ProgressState["revealedHints"];
        hintsUsedCount?: number;
      };
      if (!res.ok) {
        return {
          ok: false,
          error: data.error || "Unable to unseal that envelope right now.",
        };
      }
      if (soundEnabled) playPaperRustle();
      setProgress((prev) => ({
        ...prev,
        hintsOpened: data.hintsOpened ?? prev.hintsOpened,
        revealedHints: data.revealedHints ?? prev.revealedHints,
        hintsUsedCount: data.hintsUsedCount ?? prev.hintsUsedCount,
      }));
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: "Unable to reach the Records Office to unseal that envelope.",
      };
    }
  };

  const handleSubmitAccusation = async (
    answers: Record<QuestionId, string>,
    evidence: string[]
  ) => {
    try {
      const res = await fetch("/api/accuse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers, evidence }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        retryAfterSeconds?: number;
        allCorrect?: boolean;
        solved?: boolean;
        message?: string;
        attempts?: ProgressState["accusationAttempts"];
      };
      if (!res.ok) {
        return {
          ok: false,
          error: data.error || "The Records Office could not process your filing.",
          retryAfterSeconds: data.retryAfterSeconds,
        };
      }

      setProgress((prev) => ({
        ...prev,
        accusationAttempts: data.attempts ?? prev.accusationAttempts,
        solved: Boolean(data.solved || prev.solved),
        solvedAt: data.allCorrect
          ? prev.solvedAt ?? new Date().toISOString()
          : prev.solvedAt,
      }));

      if (data.allCorrect) {
        setFinalData(null);
      }

      return {
        ok: true,
        allCorrect: Boolean(data.allCorrect),
        message: data.message,
      };
    } catch {
      return {
        ok: false,
        error: "Could not dispatch your findings to the Records Office.",
      };
    }
  };

  const handleGoToCaseClosed = () => {
    updateProgress((p) => ({ ...p, activeTab: 9 }), { immediate: true });
    void loadFinalFolio();
  };

  const handleResetCase = async () => {
    setResetting(true);
    try {
      const res = await fetch("/api/progress", { method: "DELETE" });
      if (res.ok) {
        const data = (await res.json()) as { progress: ProgressState };
        setProgress(data.progress);
      } else {
        setProgress(DEFAULT_PROGRESS);
      }
      window.localStorage.removeItem(LOCAL_STORAGE_KEY);
      setFinalData(null);
      setFinalError(null);
      setHasSeenBriefing(false);
      setBoardOpen(false);
      setSelectedEvidenceId(null);
      setResetConfirmOpen(false);
    } catch {
      window.localStorage.removeItem(LOCAL_STORAGE_KEY);
      setProgress(DEFAULT_PROGRESS);
      setResetConfirmOpen(false);
    } finally {
      setResetting(false);
    }
  };

  const handleJumpToEvidence = (evId: string) => {
    setSelectedEvidenceId(evId);
    handleSelectTab(4);
  };

  // Closed folder landing screen (or clearance slip gate)
  if (!accessGranted || !content || !progress.folderOpened) {
    return (
      <ClosedFolderLanding
        accessRequired={accessRequired}
        accessGranted={accessGranted}
        solved={progress.solved}
        onUnlockAccess={handleUnlockAccess}
        onOpenFolder={handleOpenFolder}
      />
    );
  }

  const activeTab = progress.activeTab === 9 && !progress.solved ? 8 : progress.activeTab;
  const boardItemCount =
    progress.boardLayout.cards.length + progress.boardLayout.stickyNotes.length;

  return (
    <>
      <a
        href="#case-file-page"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-sm focus:border-2 focus:border-[#a8863a] focus:bg-[#f1e6cc] focus:px-4 focus:py-2 focus:font-typewriter focus:text-xs focus:text-[#2b2118]"
      >
        Skip to active case folio
      </a>

      <div className="no-print flex min-h-screen flex-col px-2 py-3 sm:px-5 sm:py-5 lg:px-7">
        {/* Top dark-walnut desk utility bar */}
        <header className="mx-auto mb-3 flex w-full max-w-[1360px] flex-wrap items-center justify-between gap-2 px-1 text-[#ead8b2]">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={handleCloseFolder}
              className="font-typewriter inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#a8863a]/55 bg-[#2a1d13]/90 px-2.5 py-1.5 text-[10px] tracking-[0.16em] text-[#e5cfa0] uppercase transition hover:border-[#dfc17a] hover:bg-[#38271a]"
              title="Close case folder cover"
            >
              <FolderClosed className="h-3.5 w-3.5 text-[#d4b468]" aria-hidden="true" />
              <span className="hidden sm:inline">Close cover</span>
            </button>
            <div className="min-w-0">
              <p className="font-heading truncate text-lg leading-tight text-[#f4ead3] sm:text-xl">
                The Blackthorn Affair
              </p>
              <p className="font-typewriter text-[10px] tracking-[0.16em] text-[#cbb380]/85 uppercase">
                Case No. {content.meta.caseNumber} · {progress.examinedItems.length}/
                {content.page4.items.length} examined
                {saveStatus === "saving"
                  ? " · Filing ink…"
                  : saveStatus === "offline"
                    ? " · Held locally"
                    : saveStatus === "saved"
                      ? " · Filed"
                      : ""}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setSoundEnabled((v) => !v)}
              aria-pressed={soundEnabled}
              title={soundEnabled ? "Mute desk sounds" : "Enable optional paper & stamp sounds"}
              aria-label={soundEnabled ? "Mute desk sounds" : "Enable desk sounds"}
              className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-[#a8863a]/50 bg-[#2a1d13]/85 px-2.5 py-1.5 font-typewriter text-[10px] tracking-wider text-[#e5cfa0] uppercase transition hover:border-[#dfc17a]"
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-[#dfc17a]" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-[#a6926c]" aria-hidden="true" />
              )}
              <span className="hidden md:inline">
                {soundEnabled ? "Sound on" : "Muted"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#a8863a]/50 bg-[#2a1d13]/85 px-2.5 py-1.5 font-typewriter text-[10px] tracking-wider text-[#e5cfa0] uppercase transition hover:border-[#dfc17a]"
              title="Print clean black-on-white briefing and evidence list"
            >
              <Printer className="h-3.5 w-3.5 text-[#dfc17a]" aria-hidden="true" />
              <span className="hidden md:inline">Print folio</span>
            </button>

            <button
              type="button"
              onClick={() => setBoardOpen(true)}
              className="font-typewriter inline-flex cursor-pointer items-center gap-2 rounded-[2px] border border-[#dfc17a]/85 bg-gradient-to-b from-[#33523f] to-[#22372a] px-3 py-1.5 text-[11px] tracking-[0.12em] whitespace-nowrap text-[#f4ead3] uppercase shadow-[0_3px_10px_rgba(0,0,0,0.45)] transition hover:from-[#3d634c] hover:to-[#294333]"
            >
              <LayoutGrid className="h-3.5 w-3.5 text-[#dfc17a]" aria-hidden="true" />
              <span>Board</span>
              <span className="rounded-full border border-[#dfc17a]/60 bg-[#1a2b21] px-1.5 py-0 text-[10px] text-[#f0d897]">
                {boardItemCount}
              </span>
            </button>
          </div>
        </header>

        {/* Main Open Manila Case Folder */}
        <div className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col">
          {/* Tabbed Manila Dividers Ribbon */}
          <div className="overflow-x-auto pl-0 sm:pl-11">
            <nav
              role="tablist"
              aria-label="Case file pages"
              className="flex min-w-max items-end gap-0.5 px-1 pt-1"
            >
              {TABS.map((tab) => {
                const isSelected = activeTab === tab.index;
                const isLocked = tab.index === 9 && !progress.solved;
                return (
                  <button
                    key={tab.index}
                    ref={(el) => {
                      tabButtonRefs.current[tab.index] = el;
                    }}
                    role="tab"
                    id={`tab-${tab.index}`}
                    aria-selected={isSelected}
                    aria-controls={`panel-${tab.index}`}
                    aria-label={
                      isLocked
                        ? `${tab.fullLabel} (sealed until solved)`
                        : tab.fullLabel
                    }
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => handleSelectTab(tab.index)}
                    onKeyDown={(e) => handleTabKeyDown(e, tab.index)}
                    className={`relative flex shrink-0 cursor-pointer items-center gap-1.5 rounded-t-md border border-b-0 px-2.5 py-2 font-typewriter text-[11px] tracking-wider whitespace-nowrap uppercase transition sm:px-3 xl:px-3.5 ${
                      isSelected
                        ? "z-20 -mb-px border-[#5d4420] bg-[#d7c396] pb-2.5 text-[#2b2118] shadow-[0_-3px_10px_rgba(0,0,0,0.28)]"
                        : isLocked
                          ? "border-[#5d4420]/50 bg-[#524634]/75 text-[#d4c4a2]/65 hover:bg-[#5e503c]/85"
                          : `border-[#6c531c]/75 ${tab.tint} text-[#3b2d1f] opacity-88 shadow-[inset_0_-3px_6px_rgba(64,42,16,0.16)] hover:-translate-y-0.5 hover:opacity-100`
                    }`}
                  >
                    {/* Brass tab pip */}
                    <span
                      aria-hidden="true"
                      className={`text-[10px] ${
                        isSelected
                          ? "text-[#7a1f1f]"
                          : isLocked
                            ? "text-[#c4b08b]"
                            : "text-[#6c531c]"
                      }`}
                    >
                      {isLocked ? (
                        <Lock className="inline h-3 w-3" />
                      ) : (
                        `${tab.num}·`
                      )}
                    </span>
                    <span>{tab.shortLabel}</span>
                    {tab.index === 9 && progress.solved && (
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full bg-[#2f4a3a]"
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Open folder body with green buckram cloth spine */}
          <div className="manila-folder paper-grain relative flex flex-1 overflow-hidden rounded-b-lg rounded-tr-lg border-t border-[#5d4420]">
            {/* Left bottle-green folder spine (desktop/tablet) */}
            <aside
              aria-label="Folder spine tools"
              className="hidden w-11 shrink-0 flex-col items-center justify-between border-r-2 border-[#a8863a]/70 bg-gradient-to-r from-[#1d3025] via-[#2f4a3a] to-[#23382c] py-6 text-[#e8d5ab] shadow-[inset_-4px_0_12px_rgba(0,0,0,0.42)] sm:flex"
            >
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 rounded-full border border-[#3f2c0d] bg-gradient-to-br from-[#e2c67e] to-[#7c5d20] shadow"
              />

              <span
                aria-hidden="true"
                className="font-typewriter -rotate-90 text-[9.5px] tracking-[0.28em] whitespace-nowrap text-[#e4cfa1]/75 uppercase select-none"
              >
                DETECTIVE MISSI · AH-1928-017
              </span>

              <div className="flex flex-col items-center gap-4">
                <button
                  type="button"
                  onClick={() => setResetConfirmOpen(true)}
                  title="Reopen the case from the beginning"
                  aria-label="Reopen the case from the beginning"
                  className="cursor-pointer rounded-full border border-[#a8863a]/60 bg-[#1a2b21] p-1.5 text-[#dfc17a] transition hover:border-[#f09b9b] hover:bg-[#7a1f1f] hover:text-[#f5ead0]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span
                  aria-hidden="true"
                  className="h-3.5 w-3.5 rounded-full border border-[#3f2c0d] bg-gradient-to-br from-[#e2c67e] to-[#7c5d20] shadow"
                />
              </div>
            </aside>

            {/* Active Folio Desk Surface */}
            <main
              id="case-file-page"
              className="relative flex-1 px-3 py-5 sm:px-7 sm:py-8 lg:px-10"
            >
              <div
                id={`panel-${activeTab}`}
                role="tabpanel"
                aria-labelledby={`tab-${activeTab}`}
              >
              {lockedNotice && (
                <div
                  role="status"
                  aria-live="polite"
                  className="aged-tan-sheet mx-auto mb-5 max-w-2xl border-l-4 border-[#7a1f1f] px-4 py-2.5 font-typewriter text-xs text-[#5c1414] shadow"
                >
                  {lockedNotice}
                </div>
              )}

              {activeTab === 0 && (
                <BriefingTab
                  meta={content.meta}
                  page0={content.page0}
                  hasSeenBriefing={hasSeenBriefing}
                  onMarkBriefingSeen={handleMarkBriefingSeen}
                  onNextTab={() => handleSelectTab(1)}
                />
              )}

              {activeTab === 1 && (
                <CrimeSceneTab
                  page1={content.page1}
                  onOpenEvidence={handleJumpToEvidence}
                  onNextTab={() => handleSelectTab(2)}
                />
              )}

              {activeTab === 2 && (
                <SuspectsTab
                  page2={content.page2}
                  clearedSuspects={progress.clearedSuspects}
                  pinnedCardIds={pinnedCardIds}
                  onTogglePinSuspect={handleTogglePinSuspect}
                  onUpdateCleared={handleUpdateCleared}
                />
              )}

              {activeTab === 3 && (
                <WitnessStatementsTab page3={content.page3} />
              )}

              {activeTab === 4 && (
                <EvidenceRoomTab
                  page4={content.page4}
                  examinedItems={progress.examinedItems}
                  pinnedCardIds={pinnedCardIds}
                  selectedEvidenceId={selectedEvidenceId}
                  onSelectEvidence={setSelectedEvidenceId}
                  onToggleExamined={handleToggleExamined}
                  onTogglePinEvidence={handleTogglePinEvidence}
                />
              )}

              {activeTab === 5 && (
                <TimelineTab
                  page5={content.page5}
                  timelineNotes={progress.timelineNotes}
                  onChangeTimelineNote={handleChangeTimelineNote}
                  saveStatus={saveStatus}
                />
              )}

              {activeTab === 6 && (
                <InvestigatorsNotesTab
                  page6={content.page6}
                  questionNotes={progress.questionNotes}
                  notebookText={progress.notebookText}
                  onChangeQuestionNote={handleChangeQuestionNote}
                  onChangeNotebook={handleChangeNotebook}
                  saveStatus={saveStatus}
                />
              )}

              {activeTab === 7 && (
                <HintsTab
                  page7={content.page7}
                  hintsOpened={progress.hintsOpened}
                  revealedHints={progress.revealedHints}
                  hintsUsedCount={progress.hintsUsedCount}
                  onRequestHint={handleRequestHint}
                />
              )}

              {activeTab === 8 && (
                <AccusationTab
                  form={content.accusationForm}
                  evidenceItems={content.page4.items}
                  examinedItems={progress.examinedItems}
                  attempts={progress.accusationAttempts}
                  solved={progress.solved}
                  onSubmitAccusation={handleSubmitAccusation}
                  onGoToCaseClosed={handleGoToCaseClosed}
                />
              )}

              {activeTab === 9 && progress.solved && (
                <CaseClosedTab
                  finalData={finalData}
                  loading={finalLoading || (!finalData && !finalError)}
                  error={finalError}
                  soundEnabled={soundEnabled}
                  onToggleSound={() => setSoundEnabled((v) => !v)}
                  onRetryLoad={() => void loadFinalFolio()}
                />
              )}

              </div>

              {/* Subtle bottom folder-spine footer with explicit reset link */}
              <footer className="mx-auto mt-10 flex max-w-4xl flex-wrap items-center justify-between gap-3 border-t border-[#7b6138]/45 pt-4 text-xs text-[#4a3929]">
                <span className="font-typewriter text-[10px] tracking-[0.16em] uppercase">
                  Ashcombe Police Records Office · Dossier AH-1928-017 ·{" "}
                  {progress.solved ? "Status: Closed" : "Status: Active"}
                </span>
                <button
                  type="button"
                  onClick={() => setResetConfirmOpen(true)}
                  className="font-typewriter cursor-pointer border-b border-dotted border-[#7a1f1f]/70 text-[10px] tracking-wider text-[#7a1f1f] uppercase hover:border-solid hover:text-[#4e0f0f]"
                >
                  Reopen the case from the beginning
                </button>
              </footer>
            </main>
          </div>
        </div>
      </div>

      {/* Slide-out green-baize Investigator's Board Drawer */}
      <InvestigatorsBoardDrawer
        open={boardOpen}
        onClose={() => setBoardOpen(false)}
        content={content}
        boardLayout={progress.boardLayout}
        clearedSuspects={progress.clearedSuspects}
        notebookText={progress.notebookText}
        saveStatus={saveStatus}
        onChangeBoardLayout={handleChangeBoardLayout}
        onTogglePinEvidence={handleTogglePinEvidence}
        onTogglePinSuspect={handleTogglePinSuspect}
        onUpdateCleared={handleUpdateCleared}
        onChangeNotebook={handleChangeNotebook}
        onInspectEvidence={handleJumpToEvidence}
      />

      {/* Reset confirmation modal */}
      {resetConfirmOpen && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          aria-describedby="reset-dialog-desc"
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#0f0a06]/82 p-4 backdrop-blur-[2px]"
          onClick={(e) => {
            if (e.target === e.currentTarget && !resetting) {
              setResetConfirmOpen(false);
            }
          }}
        >
          <div className="parchment-sheet paper-grain max-w-md border-2 border-[#7a1f1f] p-6 text-center shadow-2xl">
            <h3
              id="reset-dialog-title"
              className="font-heading text-2xl text-[#2b2118]"
            >
              Reopen the case from the beginning?
            </h3>
            <p
              id="reset-dialog-desc"
              className="font-body mt-2.5 text-base leading-relaxed text-[#3d2f22]"
            >
              The clerk will clear all examined ticks, margin annotations, board
              strings, cleared stamps, unsealed hint envelopes, notebook pages,
              and filed accusations, returning the dossier to its sealed state.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                disabled={resetting}
                onClick={() => void handleResetCase()}
                className="font-typewriter cursor-pointer rounded-[2px] border border-[#3f0c0c] bg-[#7a1f1f] px-4 py-2 text-xs tracking-wider text-[#f5ead0] uppercase shadow hover:bg-[#5c1414] disabled:opacity-60"
              >
                {resetting ? "Resealing dossier…" : "Yes, reseal & restart"}
              </button>
              <button
                type="button"
                disabled={resetting}
                onClick={() => setResetConfirmOpen(false)}
                className="font-typewriter cursor-pointer rounded-[2px] border border-[#6c531c] bg-[#e7d7b3] px-4 py-2 text-xs tracking-wider text-[#2b2118] uppercase hover:bg-[#dac391]"
              >
                Keep my notes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clean black-on-white print stylesheet copy */}
      <PrintableDossier content={content} progress={progress} />
    </>
  );
}
