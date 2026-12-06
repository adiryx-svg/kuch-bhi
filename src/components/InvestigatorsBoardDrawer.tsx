"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Link2,
  Pin,
  Plus,
  RotateCcw,
  ShieldCheck,
  StickyNote as StickyNoteIcon,
  Trash2,
  Users,
  X,
} from "lucide-react";
import type {
  BoardLayout,
  ClearedSuspectMap,
  EvidenceItem,
  PublicStoryContent,
  StickyNote,
  SuspectProfile,
} from "@/lib/types";
import { BrassPinSvg, RubberStamp } from "./VintageOrnaments";

interface InvestigatorsBoardDrawerProps {
  open: boolean;
  onClose: () => void;
  content: PublicStoryContent;
  boardLayout: BoardLayout;
  clearedSuspects: ClearedSuspectMap;
  notebookText: string;
  saveStatus: "idle" | "saving" | "saved" | "offline";
  onChangeBoardLayout: (next: BoardLayout) => void;
  onTogglePinEvidence: (item: EvidenceItem) => void;
  onTogglePinSuspect: (suspect: SuspectProfile) => void;
  onUpdateCleared: (suspectId: string, cleared: boolean, reason: string) => void;
  onChangeNotebook: (text: string) => void;
  onInspectEvidence: (evId: string) => void;
}

const BOARD_W = 920;
const BOARD_H = 560;
const CARD_W = 166;
const NOTE_W = 172;

export function InvestigatorsBoardDrawer({
  open,
  onClose,
  content,
  boardLayout,
  clearedSuspects,
  notebookText,
  saveStatus,
  onChangeBoardLayout,
  onTogglePinEvidence,
  onTogglePinSuspect,
  onUpdateCleared,
  onChangeNotebook,
  onInspectEvidence,
}: InvestigatorsBoardDrawerProps) {
  const [subView, setSubView] = useState<"board" | "suspects" | "notebook">("board");
  const [stringMode, setStringMode] = useState(false);
  const [stringFromId, setStringFromId] = useState<string | null>(null);
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [reasonDrafts, setReasonDrafts] = useState<Record<string, string>>({});
  const [reasonErrors, setReasonErrors] = useState<Record<string, string>>({});

  const boardRef = useRef<HTMLDivElement | null>(null);
  const noteSeqRef = useRef(0);
  const dragRef = useRef<{
    kind: "card" | "note";
    id: string;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  const pinnedIds = useMemo(
    () => new Set(boardLayout.cards.map((c) => c.id)),
    [boardLayout.cards]
  );

  const pinCenterMap = useMemo(() => {
    const map = new Map<string, { x: number; y: number }>();
    for (const card of boardLayout.cards) {
      map.set(card.id, { x: card.x + CARD_W / 2, y: card.y + 10 });
    }
    for (const note of boardLayout.stickyNotes) {
      map.set(note.id, { x: note.x + NOTE_W / 2, y: note.y + 10 });
    }
    return map;
  }, [boardLayout.cards, boardLayout.stickyNotes]);

  if (!open) return null;

  const startDrag = (
    e: React.PointerEvent,
    kind: "card" | "note",
    id: string,
    itemX: number,
    itemY: number
  ) => {
    if (stringMode) return;
    const tag = (e.target as HTMLElement).tagName;
    if (tag === "TEXTAREA" || tag === "BUTTON" || tag === "INPUT") return;
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      kind,
      id,
      offsetX: e.clientX - rect.left - itemX,
      offsetY: e.clientY - rect.top - itemY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const width = drag.kind === "card" ? CARD_W : NOTE_W;
    const nextX = Math.round(
      Math.max(12, Math.min(BOARD_W - width - 12, e.clientX - rect.left - drag.offsetX))
    );
    const nextY = Math.round(
      Math.max(12, Math.min(BOARD_H - 96, e.clientY - rect.top - drag.offsetY))
    );

    if (drag.kind === "card") {
      onChangeBoardLayout({
        ...boardLayout,
        cards: boardLayout.cards.map((c) =>
          c.id === drag.id ? { ...c, x: nextX, y: nextY } : c
        ),
      });
    } else {
      onChangeBoardLayout({
        ...boardLayout,
        stickyNotes: boardLayout.stickyNotes.map((n) =>
          n.id === drag.id ? { ...n, x: nextX, y: nextY } : n
        ),
      });
    }
  };

  const endDrag = () => {
    dragRef.current = null;
  };

  const handleItemStringClick = (targetId: string) => {
    if (!stringMode) return;
    if (!stringFromId) {
      setStringFromId(targetId);
      return;
    }
    if (stringFromId === targetId) {
      setStringFromId(null);
      return;
    }
    const exists = boardLayout.connections.some(
      (c) =>
        (c.fromId === stringFromId && c.toId === targetId) ||
        (c.fromId === targetId && c.toId === stringFromId)
    );
    if (!exists) {
      const pair = [stringFromId, targetId].sort().join("--");
      const id = `str:${pair}`;
      onChangeBoardLayout({
        ...boardLayout,
        connections: [
          ...boardLayout.connections,
          { id, fromId: stringFromId, toId: targetId },
        ],
      });
    }
    setStringFromId(null);
  };

  const removeConnection = (connId: string) => {
    onChangeBoardLayout({
      ...boardLayout,
      connections: boardLayout.connections.filter((c) => c.id !== connId),
    });
  };

  const addStickyNote = (tone: StickyNote["tone"] = "amber") => {
    noteSeqRef.current += 1;
    const count = boardLayout.stickyNotes.length;
    const x = 44 + ((count * 52) % (BOARD_W - NOTE_W - 80));
    const y = 48 + ((count * 38) % (BOARD_H - 190));
    const tilts = [-1.4, 1.1, -0.8, 1.5, -1.1];
    let candidate = `note:${count + noteSeqRef.current}`;
    while (boardLayout.stickyNotes.some((n) => n.id === candidate)) {
      noteSeqRef.current += 1;
      candidate = `note:${count + noteSeqRef.current}`;
    }
    const note: StickyNote = {
      id: candidate,
      text: "",
      tone,
      x,
      y,
      tilt: tilts[count % tilts.length],
    };
    onChangeBoardLayout({
      ...boardLayout,
      stickyNotes: [...boardLayout.stickyNotes, note],
    });
  };

  const updateStickyText = (id: string, text: string) => {
    onChangeBoardLayout({
      ...boardLayout,
      stickyNotes: boardLayout.stickyNotes.map((n) =>
        n.id === id ? { ...n, text } : n
      ),
    });
  };

  const removeStickyNote = (id: string) => {
    onChangeBoardLayout({
      ...boardLayout,
      stickyNotes: boardLayout.stickyNotes.filter((n) => n.id !== id),
      connections: boardLayout.connections.filter(
        (c) => c.fromId !== id && c.toId !== id
      ),
    });
  };

  const removeCard = (id: string) => {
    onChangeBoardLayout({
      ...boardLayout,
      cards: boardLayout.cards.filter((c) => c.id !== id),
      connections: boardLayout.connections.filter(
        (c) => c.fromId !== id && c.toId !== id
      ),
    });
  };

  const handleSuspectClearClick = (suspectId: string) => {
    const currentText =
      reasonDrafts[suspectId] ?? clearedSuspects[suspectId]?.reason ?? "";
    if (!currentText.trim()) {
      setReasonErrors((prev) => ({
        ...prev,
        [suspectId]: "State your evidence, not your feeling, before clearing.",
      }));
      return;
    }
    setReasonErrors((prev) => {
      const next = { ...prev };
      delete next[suspectId];
      return next;
    });
    onUpdateCleared(suspectId, true, currentText.trim());
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Investigator's Board"
      className="fixed inset-0 z-50 flex justify-end bg-[#0c0805]/78 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex h-full w-full max-w-6xl flex-col border-l-4 border-[#6c531c] bg-[#1f150e] text-[#f1e6cc] shadow-[-16px_0_48px_rgba(0,0,0,0.75)]">
        {/* Top wooden frame header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#a8863a]/55 bg-gradient-to-b from-[#2f2015] to-[#21160e] px-4 py-3 sm:px-6">
          <div>
            <p className="font-typewriter text-[10px] tracking-[0.22em] text-[#d4b468] uppercase">
              Ashcombe Study · Case No. AH-1928-017
            </p>
            <h2 className="font-heading text-xl text-[#f4ead3] sm:text-2xl">
              Investigator&apos;s Board
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Sub-view switcher */}
            <nav
              aria-label="Board sections"
              className="inline-flex rounded-[2px] border border-[#a8863a]/60 bg-[#170f09] p-0.5"
            >
              <button
                type="button"
                aria-pressed={subView === "board"}
                onClick={() => setSubView("board")}
                className={`font-typewriter inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-[11px] tracking-wider uppercase transition ${
                  subView === "board"
                    ? "bg-[#2f4a3a] text-[#f4ead3]"
                    : "text-[#d5be90] hover:text-[#f4ead3]"
                }`}
              >
                <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                Baize Board ({boardLayout.cards.length + boardLayout.stickyNotes.length})
              </button>
              <button
                type="button"
                aria-pressed={subView === "suspects"}
                onClick={() => setSubView("suspects")}
                className={`font-typewriter inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-[11px] tracking-wider uppercase transition ${
                  subView === "suspects"
                    ? "bg-[#2f4a3a] text-[#f4ead3]"
                    : "text-[#d5be90] hover:text-[#f4ead3]"
                }`}
              >
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                Suspects
              </button>
              <button
                type="button"
                aria-pressed={subView === "notebook"}
                onClick={() => setSubView("notebook")}
                className={`font-typewriter inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-[11px] tracking-wider uppercase transition ${
                  subView === "notebook"
                    ? "bg-[#2f4a3a] text-[#f4ead3]"
                    : "text-[#d5be90] hover:text-[#f4ead3]"
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Notebook
              </button>
            </nav>

            <span className="font-typewriter hidden text-[10px] tracking-widest text-[#d4b468]/80 uppercase sm:inline">
              {saveStatus === "saving"
                ? "Filing…"
                : saveStatus === "offline"
                  ? "Local"
                  : "Saved"}
            </span>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Investigator's Board"
              className="font-typewriter inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-[#a8863a] bg-[#3b291c] px-3 py-1.5 text-xs text-[#f4ead3] uppercase hover:bg-[#4e3726]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Close
            </button>
          </div>
        </header>

        {/* Sub-view 1: Green-Baize Draggable Board */}
        {subView === "board" && (
          <div className="flex min-h-0 flex-1 flex-col">
            {/* Board toolbar */}
            <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-[#6c531c]/60 bg-[#261a11] px-4 py-2.5 sm:px-6">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAddMenuOpen((v) => !v)}
                  className="font-typewriter inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#a8863a] bg-[#342418] px-3 py-1.5 text-[11px] tracking-wider text-[#f4ead3] uppercase hover:bg-[#443020]"
                >
                  <Plus className="h-3.5 w-3.5 text-[#dfc17a]" aria-hidden="true" />
                  Pin dossier / exhibit
                </button>

                <button
                  type="button"
                  onClick={() => addStickyNote("amber")}
                  className="font-typewriter inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#a8863a] bg-[#e9d59b] px-3 py-1.5 text-[11px] tracking-wider text-[#2b2118] uppercase hover:bg-[#f0dfad]"
                >
                  <StickyNoteIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  Add sticky note
                </button>

                <button
                  type="button"
                  aria-pressed={stringMode}
                  onClick={() => {
                    setStringMode((v) => !v);
                    setStringFromId(null);
                  }}
                  className={`font-typewriter inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border px-3 py-1.5 text-[11px] tracking-wider uppercase transition ${
                    stringMode
                      ? "border-[#f09b9b] bg-[#7a1f1f] text-[#fff2e6] shadow-[0_0_12px_rgba(122,31,31,0.7)]"
                      : "border-[#a8863a] bg-[#342418] text-[#f4ead3] hover:bg-[#443020]"
                  }`}
                >
                  <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {stringMode
                    ? stringFromId
                      ? "Click 2nd item to tie string"
                      : "Click 1st item for string"
                    : "Tie red string"}
                </button>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-body text-sm italic text-[#d8c499]/90">
                  {stringMode
                    ? "Click two pinned cards or notes to draw a red string."
                    : "Drag cards anywhere across the green baize."}
                </span>
              </div>

              {/* Quick pin dropdown panel */}
              {addMenuOpen && (
                <div className="parchment-sheet absolute top-full left-4 z-40 mt-2 max-h-80 w-[min(92vw,520px)] overflow-y-auto border-2 border-[#6c531c] p-4 text-[#2b2118] shadow-2xl">
                  <div className="mb-2 flex items-center justify-between border-b border-[#8e7448] pb-1.5">
                    <span className="font-typewriter text-xs tracking-wider uppercase">
                      Select cards to pin or remove
                    </span>
                    <button
                      type="button"
                      onClick={() => setAddMenuOpen(false)}
                      className="font-typewriter cursor-pointer text-[11px] text-[#7a1f1f] uppercase"
                    >
                      Done
                    </button>
                  </div>
                  <p className="font-typewriter mt-2 text-[10px] tracking-widest text-[#7a1f1f] uppercase">
                    Suspects
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {content.page2.suspects.map((s) => {
                      const pinned = pinnedIds.has(`sus:${s.id}`);
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => onTogglePinSuspect(s)}
                          className={`font-typewriter cursor-pointer rounded-[2px] border px-2 py-1 text-[10px] transition ${
                            pinned
                              ? "border-[#7a1f1f] bg-[#7a1f1f] text-[#f5ead0]"
                              : "border-[#7b6138] bg-[#f4ead3] text-[#2b2118] hover:bg-[#e5d4ae]"
                          }`}
                        >
                          {pinned ? "✓ " : "+ "}
                          {s.displayName}
                        </button>
                      );
                    })}
                  </div>
                  <p className="font-typewriter mt-3 text-[10px] tracking-widest text-[#2f4a3a] uppercase">
                    Exhibits
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {content.page4.items.map((ev) => {
                      const pinned = pinnedIds.has(`ev:${ev.id}`);
                      return (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => onTogglePinEvidence(ev)}
                          className={`font-typewriter cursor-pointer rounded-[2px] border px-2 py-1 text-[10px] transition ${
                            pinned
                              ? "border-[#2f4a3a] bg-[#2f4a3a] text-[#f5ead0]"
                              : "border-[#7b6138] bg-[#f4ead3] text-[#2b2118] hover:bg-[#e5d4ae]"
                          }`}
                        >
                          {pinned ? "✓ " : "+ "}
                          {ev.id}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Scrollable baize canvas */}
            <div className="flex-1 overflow-auto p-4 sm:p-6">
              <div
                ref={boardRef}
                onPointerMove={handlePointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                style={{ width: BOARD_W, height: BOARD_H }}
                className="baize-board relative mx-auto rounded-sm border-[10px] border-[#3d291a] shadow-[0_14px_40px_rgba(0,0,0,0.65)] ring-1 ring-[#a8863a]/60 select-none"
              >
                {/* Brass corner brackets */}
                <span aria-hidden="true" className="absolute top-1.5 left-1.5 h-4 w-4 border-t-2 border-l-2 border-[#a8863a]/70" />
                <span aria-hidden="true" className="absolute top-1.5 right-1.5 h-4 w-4 border-t-2 border-r-2 border-[#a8863a]/70" />
                <span aria-hidden="true" className="absolute bottom-1.5 left-1.5 h-4 w-4 border-b-2 border-l-2 border-[#a8863a]/70" />
                <span aria-hidden="true" className="absolute bottom-1.5 right-1.5 h-4 w-4 border-b-2 border-r-2 border-[#a8863a]/70" />

                {/* Empty state hint */}
                {boardLayout.cards.length === 0 &&
                  boardLayout.stickyNotes.length === 0 && (
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
                      <p className="font-heading text-2xl text-[#e9d8b4]/85">
                        The green baize stands clear, Detective Missi.
                      </p>
                      <p className="font-body mt-2 max-w-md text-base italic text-[#d5c29b]/80">
                        Pin suspect dossiers or evidence exhibits from the toolbar
                        above (or directly from Tabs 2 and 4), add sticky notes,
                        and tie red string between suspicious links.
                      </p>
                    </div>
                  )}

                {/* SVG Red-String Connections Layer */}
                <svg
                  width={BOARD_W}
                  height={BOARD_H}
                  className="pointer-events-none absolute inset-0 z-10"
                  aria-hidden="true"
                >
                  {boardLayout.connections.map((conn) => {
                    const a = pinCenterMap.get(conn.fromId);
                    const b = pinCenterMap.get(conn.toId);
                    if (!a || !b) return null;
                    const midX = (a.x + b.x) / 2;
                    const dist = Math.hypot(b.x - a.x, b.y - a.y);
                    const sag = Math.min(48, dist * 0.14);
                    const midY = (a.y + b.y) / 2 + sag;
                    const d = `M ${a.x} ${a.y} Q ${midX} ${midY} ${b.x} ${b.y}`;
                    return (
                      <g key={conn.id}>
                        <path
                          d={d}
                          fill="none"
                          stroke="rgba(0,0,0,0.42)"
                          strokeWidth="3.5"
                          transform="translate(1,3)"
                        />
                        <path
                          d={d}
                          fill="none"
                          stroke="#9e2424"
                          strokeWidth="2.3"
                          strokeLinecap="round"
                        />
                        <path
                          d={d}
                          fill="none"
                          stroke="#cc4a4a"
                          strokeWidth="0.7"
                          strokeDasharray="3 3"
                          opacity="0.65"
                        />
                      </g>
                    );
                  })}
                </svg>

                {/* Interactive cut-string buttons at midpoints */}
                {boardLayout.connections.map((conn) => {
                  const a = pinCenterMap.get(conn.fromId);
                  const b = pinCenterMap.get(conn.toId);
                  if (!a || !b) return null;
                  const midX = (a.x + b.x) / 2;
                  const dist = Math.hypot(b.x - a.x, b.y - a.y);
                  const midY = (a.y + b.y) / 2 + Math.min(48, dist * 0.14) * 0.5;
                  return (
                    <button
                      key={`cut-${conn.id}`}
                      type="button"
                      onClick={() => removeConnection(conn.id)}
                      title="Cut this red string"
                      aria-label="Remove red string connection"
                      style={{ left: midX - 9, top: midY - 9 }}
                      className="absolute z-20 flex h-4.5 w-4.5 cursor-pointer items-center justify-center rounded-full border border-[#f1e6cc]/70 bg-[#7a1f1f] text-[10px] leading-none text-[#f1e6cc] opacity-75 shadow transition hover:scale-125 hover:opacity-100"
                    >
                      ×
                    </button>
                  );
                })}

                {/* Pinned Evidence & Suspect Cards */}
                {boardLayout.cards.map((card) => {
                  const isSource = stringFromId === card.id;
                  const isCleared =
                    card.kind === "suspect" &&
                    Boolean(clearedSuspects[card.refId]?.cleared);
                  return (
                    <div
                      key={card.id}
                      onPointerDown={(e) =>
                        startDrag(e, "card", card.id, card.x, card.y)
                      }
                      onClick={() => handleItemStringClick(card.id)}
                      style={{
                        left: card.x,
                        top: card.y,
                        width: CARD_W,
                        transform: `rotate(${card.tilt}deg)`,
                      }}
                      className={`parchment-sheet absolute z-15 rounded-[2px] p-3 pt-4 text-[#2b2118] shadow-[0_6px_14px_rgba(0,0,0,0.48)] ${
                        stringMode
                          ? "cursor-crosshair ring-2 ring-[#dfc17a]/70 hover:ring-[#f2cc6c]"
                          : "cursor-grab active:cursor-grabbing"
                      } ${isSource ? "ring-3 ring-[#d93838]" : ""}`}
                    >
                      <BrassPinSvg
                        tone={
                          card.kind === "suspect"
                            ? isCleared
                              ? "green"
                              : "oxblood"
                            : "brass"
                        }
                        className="absolute -top-2.5 left-1/2 h-5 w-5 -translate-x-1/2"
                      />

                      <div className="flex items-start justify-between gap-1">
                        <span
                          className={`font-typewriter text-[9px] tracking-widest uppercase ${
                            card.kind === "suspect"
                              ? "text-[#7a1f1f]"
                              : "text-[#2f4a3a]"
                          }`}
                        >
                          {card.kind === "suspect" ? "Suspect" : card.refId}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeCard(card.id);
                          }}
                          aria-label={`Unpin ${card.label}`}
                          className="cursor-pointer text-[#6c531c] hover:text-[#7a1f1f]"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>

                      <p className="font-heading mt-1 text-sm leading-tight text-[#2b2118]">
                        {card.label}
                      </p>
                      <p className="font-body mt-0.5 text-xs italic text-[#544231]">
                        {card.sublabel}
                      </p>

                      {isCleared && (
                        <span className="font-typewriter mt-1.5 inline-block border border-[#2f4a3a] px-1 text-[8.5px] text-[#2f4a3a] uppercase">
                          Cleared
                        </span>
                      )}

                      {card.kind === "evidence" && !stringMode && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onClose();
                            onInspectEvidence(card.refId);
                          }}
                          className="font-typewriter mt-2 block cursor-pointer border-b border-[#7a1f1f]/60 text-[9px] text-[#7a1f1f] uppercase hover:text-[#4e1010]"
                        >
                          Inspect exhibit →
                        </button>
                      )}
                    </div>
                  );
                })}

                {/* Typed Sticky Notes */}
                {boardLayout.stickyNotes.map((note) => {
                  const isSource = stringFromId === note.id;
                  const bg =
                    note.tone === "sage"
                      ? "bg-[#dce3ce] border-[#64755b]"
                      : note.tone === "parchment"
                        ? "bg-[#f4e9cf] border-[#8b734b]"
                        : "bg-[#f1dfaa] border-[#967c3b]";
                  return (
                    <div
                      key={note.id}
                      onPointerDown={(e) =>
                        startDrag(e, "note", note.id, note.x, note.y)
                      }
                      onClick={() => handleItemStringClick(note.id)}
                      style={{
                        left: note.x,
                        top: note.y,
                        width: NOTE_W,
                        transform: `rotate(${note.tilt}deg)`,
                      }}
                      className={`absolute z-15 rounded-[1px] border p-2.5 pt-4 text-[#2b2118] shadow-[2px_6px_14px_rgba(0,0,0,0.45)] ${bg} ${
                        stringMode
                          ? "cursor-crosshair ring-2 ring-[#dfc17a]/70"
                          : "cursor-grab active:cursor-grabbing"
                      } ${isSource ? "ring-3 ring-[#d93838]" : ""}`}
                    >
                      <BrassPinSvg
                        tone="oxblood"
                        className="absolute -top-2.5 left-1/2 h-5 w-5 -translate-x-1/2"
                      />
                      <div className="mb-1 flex items-center justify-between">
                        <span className="font-typewriter text-[8.5px] tracking-widest text-[#544231] uppercase">
                          Note slip
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeStickyNote(note.id);
                          }}
                          aria-label="Discard sticky note"
                          className="cursor-pointer text-[#6c531c] hover:text-[#7a1f1f]"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                      <textarea
                        rows={3}
                        aria-label="Sticky note text"
                        value={note.text}
                        onChange={(e) =>
                          updateStickyText(note.id, e.target.value)
                        }
                        placeholder="Type clue or question…"
                        className="font-hand w-full resize-none bg-transparent text-base leading-snug text-[#241b13] focus:outline-none placeholder:text-[#7a6850]"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Sub-view 2: Suspects Clearance Panel */}
        {subView === "suspects" && (
          <div className="flex-1 overflow-y-auto p-5 sm:p-7">
            <div className="mx-auto max-w-3xl space-y-4">
              <div className="border-b border-[#a8863a]/50 pb-3">
                <h3 className="font-heading text-2xl text-[#f4ead3]">
                  Suspects Register
                </h3>
                <p className="font-body mt-1 text-base italic text-[#d8c499]">
                  A suspect may only be stamped &ldquo;Cleared&rdquo; once you
                  record a written reason backed by evidence.
                </p>
              </div>

              {content.page2.suspects.map((s) => {
                const entry = clearedSuspects[s.id];
                const isCleared = Boolean(entry?.cleared);
                const draft = reasonDrafts[s.id] ?? entry?.reason ?? "";
                const err = reasonErrors[s.id];

                return (
                  <div
                    key={s.id}
                    className="parchment-sheet paper-grain p-4 text-[#2b2118]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-typewriter text-[10px] tracking-widest text-[#7a1f1f] uppercase">
                          Dossier {s.number} · {s.role}
                        </span>
                        <h4 className="font-heading text-xl text-[#2b2118]">
                          {s.displayName} ({s.age})
                        </h4>
                      </div>
                      {isCleared && (
                        <RubberStamp
                          text="CLEARED"
                          tone="green"
                          size="sm"
                          rotateClass="rotate-3"
                        />
                      )}
                    </div>

                    <div className="mt-3">
                      <label
                        htmlFor={`board-clear-${s.id}`}
                        className="font-typewriter block text-[10px] tracking-wider text-[#544231] uppercase"
                      >
                        State your evidence, not your feeling
                      </label>
                      <textarea
                        id={`board-clear-${s.id}`}
                        rows={2}
                        value={draft}
                        onChange={(e) => {
                          setReasonDrafts((p) => ({
                            ...p,
                            [s.id]: e.target.value,
                          }));
                          if (err) {
                            setReasonErrors((p) => {
                              const next = { ...p };
                              delete next[s.id];
                              return next;
                            });
                          }
                        }}
                        placeholder="State your evidence, not your feeling…"
                        className="font-hand mt-1 w-full rounded-[2px] border border-[#8e7448] bg-[#faf3e2] px-3 py-1.5 text-lg text-[#2b2118] placeholder:text-[#86725c]"
                      />
                      {err && (
                        <p
                          role="alert"
                          className="font-body mt-1 text-sm text-[#7a1f1f]"
                        >
                          {err}
                        </p>
                      )}
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onTogglePinSuspect(s)}
                        className="font-typewriter inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-[#6c531c] bg-[#e7d7b3] px-2.5 py-1 text-[10px] text-[#2b2118] uppercase hover:bg-[#dac391]"
                      >
                        <Pin className="h-3 w-3" aria-hidden="true" />
                        {pinnedIds.has(`sus:${s.id}`) ? "Unpin from board" : "Pin to board"}
                      </button>

                      <div className="flex items-center gap-2">
                        {isCleared && (
                          <button
                            type="button"
                            onClick={() => onUpdateCleared(s.id, false, draft)}
                            className="font-typewriter inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-[#7a1f1f] px-2.5 py-1 text-[10px] text-[#7a1f1f] uppercase hover:bg-[#f4ddd5]"
                          >
                            <RotateCcw className="h-3 w-3" aria-hidden="true" />
                            Withdraw clearance
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleSuspectClearClick(s.id)}
                          className="font-typewriter inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-[#1f3327] bg-[#2f4a3a] px-3 py-1 text-[10px] tracking-wider text-[#f1e6cc] uppercase hover:bg-[#22372b]"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          {isCleared ? "Update clearance" : "Mark Cleared"}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Sub-view 3: Free-form Handwritten Notebook */}
        {subView === "notebook" && (
          <div className="flex-1 overflow-y-auto p-5 sm:p-8">
            <div className="lined-paper mx-auto min-h-[480px] max-w-3xl border-2 border-[#6c531c] py-6 pr-6 pl-14 text-[#2b2118] shadow-2xl sm:pr-10 sm:pl-16">
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#7a1f1f]/45 pb-2">
                <h3 className="font-heading text-2xl text-[#2b2118]">
                  Detective Missi&apos;s Pocket Notebook
                </h3>
                <span className="font-typewriter text-[10px] tracking-widest text-[#544231] uppercase">
                  {saveStatus === "saving"
                    ? "Filing ink…"
                    : saveStatus === "offline"
                      ? "Saved locally"
                      : "Auto-saved to dossier"}
                </span>
              </div>
              <label htmlFor="drawer-notebook-input" className="sr-only">
                Free-form detective notebook
              </label>
              <textarea
                id="drawer-notebook-input"
                rows={16}
                value={notebookText}
                onChange={(e) => onChangeNotebook(e.target.value)}
                placeholder="Write observations, timings, contradictions, and hypotheses…"
                className="font-hand w-full resize-y bg-transparent text-2xl leading-[30px] text-[#231911] focus:outline-none placeholder:text-[#86725c]"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
