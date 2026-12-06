"use client";

import React, { useState } from "react";
import { Pin, ShieldCheck, RotateCcw } from "lucide-react";
import type {
  ClearedSuspectMap,
  PublicStoryContent,
  SuspectProfile,
} from "@/lib/types";
import { SuspectSilhouette } from "../SuspectSilhouettes";
import {
  BrassPinSvg,
  OrnamentalDivider,
  PaperClipSvg,
  RubberStamp,
} from "../VintageOrnaments";

const TILT_CLASSES = [
  "tilt-neg-sm",
  "tilt-pos-sm",
  "tilt-neg-md",
  "tilt-pos-sm",
  "tilt-pos-md",
  "tilt-neg-sm",
  "tilt-pos-sm",
];

interface SuspectsTabProps {
  page2: PublicStoryContent["page2"];
  clearedSuspects: ClearedSuspectMap;
  pinnedCardIds: Set<string>;
  onTogglePinSuspect: (suspect: SuspectProfile) => void;
  onUpdateCleared: (suspectId: string, cleared: boolean, reason: string) => void;
}

export function SuspectsTab({
  page2,
  clearedSuspects,
  pinnedCardIds,
  onTogglePinSuspect,
  onUpdateCleared,
}: SuspectsTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftReason, setDraftReason] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const openClearForm = (suspectId: string) => {
    const existing = clearedSuspects[suspectId];
    setEditingId(suspectId);
    setDraftReason(existing?.reason ?? "");
    setValidationError(null);
  };

  const handleSaveClear = (suspectId: string) => {
    if (!draftReason.trim()) {
      setValidationError(
        "The Inspector requires evidence before stamping a dossier cleared."
      );
      return;
    }
    onUpdateCleared(suspectId, true, draftReason.trim());
    setEditingId(null);
    setValidationError(null);
  };

  const clearedCount = page2.suspects.filter(
    (s) => clearedSuspects[s.id]?.cleared
  ).length;

  return (
    <section aria-labelledby="suspects-heading" className="animate-sheet-reveal space-y-6">
      <header className="parchment-sheet paper-grain flex flex-wrap items-center justify-between gap-4 px-6 py-5">
        <div>
          <p className="font-typewriter text-[10px] tracking-[0.22em] text-[#7a1f1f] uppercase">
            Persons of Interest · 7 Dossiers
          </p>
          <h2
            id="suspects-heading"
            className="font-heading mt-1 text-2xl text-[#2b2118] sm:text-3xl"
          >
            {page2.heading}
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-typewriter border border-[#6c531c]/60 bg-[#e5d5af] px-3 py-1.5 text-xs text-[#2b2118]">
            Cleared: {clearedCount} / {page2.suspects.length}
          </span>
        </div>
      </header>

      <div className="grid gap-7 lg:grid-cols-2">
        {page2.suspects.map((suspect, idx) => {
          const cardId = `sus:${suspect.id}`;
          const isPinned = pinnedCardIds.has(cardId);
          const clearInfo = clearedSuspects[suspect.id];
          const isCleared = Boolean(clearInfo?.cleared);
          const isEditing = editingId === suspect.id;

          return (
            <article
              key={suspect.id}
              aria-labelledby={`suspect-title-${suspect.id}`}
              className={`parchment-sheet paper-grain relative flex flex-col justify-between p-5 transition-shadow hover:shadow-[0_14px_30px_rgba(0,0,0,0.4)] sm:p-6 ${TILT_CLASSES[idx % TILT_CLASSES.length]}`}
            >
              <div
                aria-hidden="true"
                className="foxing-spots pointer-events-none absolute inset-0 opacity-65"
              />

              {/* Top decorative brass pin */}
              <BrassPinSvg
                tone={isCleared ? "green" : "oxblood"}
                className="absolute -top-2.5 left-1/2 h-6 w-6 -translate-x-1/2"
              />

              <div>
                {/* Header bar with pinned silhouette portrait */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <div className="relative mx-auto shrink-0 -rotate-2 sm:mx-0">
                    <PaperClipSvg className="absolute -top-4 left-2 z-10 h-10 w-5 -rotate-12" />
                    <SuspectSilhouette
                      suspectId={suspect.id}
                      name={suspect.displayName}
                      className="h-32 w-26 shadow-[2px_3px_8px_rgba(0,0,0,0.28)]"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#6c531c]/55 pb-2">
                      <h3
                        id={`suspect-title-${suspect.id}`}
                        className="font-heading text-xl leading-snug text-[#2b2118]"
                      >
                        {suspect.titleLine}
                      </h3>
                      {isCleared && (
                        <RubberStamp
                          text="CLEARED"
                          tone="green"
                          size="sm"
                          rotateClass="rotate-6"
                        />
                      )}
                    </div>

                    <p className="font-body mt-2.5 text-base leading-relaxed text-[#2b2118]">
                      {suspect.summary}
                    </p>
                  </div>
                </div>

                {/* Structured dossier lines (verbatim) */}
                <dl className="mt-4 space-y-2.5 border-t border-dashed border-[#a8863a]/70 pt-3.5 text-sm">
                  {suspect.apparentMotive && (
                    <div>
                      <dt className="font-typewriter inline text-xs tracking-wider text-[#7a1f1f] uppercase">
                        Apparent motive:{" "}
                      </dt>
                      <dd className="font-body inline text-base text-[#2b2118]">
                        {suspect.apparentMotive}
                      </dd>
                    </div>
                  )}

                  <div>
                    <dt className="font-typewriter inline text-xs tracking-wider text-[#2f4a3a] uppercase">
                      Alibi:{" "}
                    </dt>
                    <dd className="font-body inline text-base text-[#2b2118]">
                      {suspect.alibi}
                    </dd>
                  </div>

                  {/* Typed Known Secret strip */}
                  <div className="border border-[#7a1f1f]/35 bg-[#e6d5ad]/75 px-3 py-2">
                    <dt className="font-typewriter inline text-xs tracking-wider text-[#7a1f1f] uppercase">
                      {suspect.secretLabel}:{" "}
                    </dt>
                    <dd className="font-typewriter inline text-[13px] leading-relaxed text-[#2b2118]">
                      {suspect.knownSecret}
                    </dd>
                  </div>
                </dl>

                {/* Verbatim interview excerpt */}
                <div className="mt-4 border-l-2 border-[#a8863a] bg-[#f5edd9]/70 py-2.5 pr-3 pl-3.5">
                  <p className="font-typewriter mb-1.5 text-[11px] tracking-[0.14em] text-[#544231] uppercase">
                    {suspect.interviewHeading}
                  </p>
                  <div className="space-y-1.5">
                    {suspect.interview.map((line, lineIdx) => (
                      <p
                        key={lineIdx}
                        className="font-body text-[15px] leading-snug text-[#2b2118]"
                      >
                        <span className="font-typewriter text-xs text-[#4a3929]">
                          {line.speaker}:
                        </span>{" "}
                        <span
                          className={
                            line.speaker === "Inspector" ? "" : "italic"
                          }
                        >
                          {line.text}
                        </span>
                      </p>
                    ))}
                  </div>
                </div>

                {/* Active cleared note */}
                {isCleared && clearInfo?.reason && !isEditing && (
                  <div className="mt-3 border border-[#2f4a3a]/45 bg-[#e4e8d8]/65 px-3 py-2">
                    <p className="font-typewriter text-[10px] tracking-widest text-[#2f4a3a] uppercase">
                      Missi&apos;s basis for clearing:
                    </p>
                    <p className="font-hand mt-0.5 text-lg leading-snug text-[#1f3327]">
                      {clearInfo.reason}
                    </p>
                  </div>
                )}

                {/* Inline Clear Suspect evidence form */}
                {isEditing && (
                  <div className="mt-3 border border-[#6c531c] bg-[#e9d9b4] p-3">
                    <label
                      htmlFor={`clear-reason-${suspect.id}`}
                      className="font-typewriter block text-[11px] tracking-wider text-[#2b2118] uppercase"
                    >
                      State your evidence, not your feeling
                    </label>
                    <textarea
                      id={`clear-reason-${suspect.id}`}
                      rows={2}
                      value={draftReason}
                      onChange={(e) => {
                        setDraftReason(e.target.value);
                        if (validationError) setValidationError(null);
                      }}
                      placeholder="State your evidence, not your feeling…"
                      className="font-hand mt-1.5 w-full rounded-[2px] border border-[#7b6138] bg-[#f7efdc] px-2.5 py-1.5 text-lg text-[#2b2118] placeholder:text-[#786550]"
                    />
                    {validationError && (
                      <p
                        role="alert"
                        className="font-body mt-1 text-sm text-[#7a1f1f]"
                      >
                        {validationError}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveClear(suspect.id)}
                        className="font-typewriter cursor-pointer rounded-[2px] border border-[#1f3327] bg-[#2f4a3a] px-3 py-1 text-[11px] tracking-wider text-[#f1e6cc] uppercase hover:bg-[#23382c]"
                      >
                        Stamp Cleared
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="font-typewriter cursor-pointer rounded-[2px] border border-[#6c531c] bg-transparent px-3 py-1 text-[11px] tracking-wider text-[#2b2118] uppercase hover:bg-[#dfd0aa]"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Card footer controls */}
              <footer className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#a8863a]/50 pt-3">
                <button
                  type="button"
                  onClick={() => onTogglePinSuspect(suspect)}
                  className={`font-typewriter inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border px-2.5 py-1 text-[11px] tracking-wider uppercase transition ${
                    isPinned
                      ? "border-[#7a1f1f] bg-[#7a1f1f] text-[#f5ead0]"
                      : "border-[#6c531c]/70 bg-[#e8d8b3] text-[#2b2118] hover:bg-[#dcc694]"
                  }`}
                >
                  <Pin className="h-3 w-3" aria-hidden="true" />
                  {isPinned ? "Pinned on Board" : "Pin to Board"}
                </button>

                <div className="flex items-center gap-2">
                  {isCleared ? (
                    <>
                      <button
                        type="button"
                        onClick={() => openClearForm(suspect.id)}
                        className="font-typewriter cursor-pointer border-b border-[#2f4a3a] text-[11px] tracking-wider text-[#2f4a3a] uppercase hover:text-[#1d2e24]"
                      >
                        Amend note
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateCleared(
                            suspect.id,
                            false,
                            clearInfo?.reason ?? ""
                          )
                        }
                        className="font-typewriter inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-[#6c531c]/70 px-2.5 py-1 text-[11px] tracking-wider text-[#2b2118] uppercase hover:bg-[#e1cfa4]"
                      >
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        Restore
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openClearForm(suspect.id)}
                      className="font-typewriter inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#2f4a3a] bg-[#f4ead3] px-2.5 py-1 text-[11px] tracking-wider text-[#2f4a3a] uppercase transition hover:bg-[#2f4a3a] hover:text-[#f1e6cc]"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Mark Cleared
                    </button>
                  )}
                </div>
              </footer>
            </article>
          );
        })}
      </div>
    </section>
  );
}

interface WitnessStatementsTabProps {
  page3: PublicStoryContent["page3"];
}

export function WitnessStatementsTab({ page3 }: WitnessStatementsTabProps) {
  return (
    <section
      aria-labelledby="statements-heading"
      className="animate-sheet-reveal mx-auto max-w-3xl space-y-7"
    >
      <header className="parchment-sheet paper-grain px-6 py-5">
        <p className="font-typewriter text-[10px] tracking-[0.22em] text-[#7a1f1f] uppercase">
          Sworn Depositions · Taken 15 December 1928
        </p>
        <h2
          id="statements-heading"
          className="font-heading mt-1 text-2xl text-[#2b2118] sm:text-3xl"
        >
          {page3.heading}
        </h2>
      </header>

      {page3.statements.map((stmt, idx) => {
        const isHand = stmt.style === "handwritten";
        return (
          <React.Fragment key={stmt.id}>
            <article
              aria-labelledby={`stmt-${stmt.id}`}
              className={`lined-paper paper-grain relative border border-[#8e7448]/60 pt-5 pr-6 pb-6 pl-14 shadow-[0_6px_18px_rgba(14,8,4,0.28)] sm:pr-9 sm:pl-16 ${TILT_CLASSES[idx % TILT_CLASSES.length]}`}
            >
              <PaperClipSvg className="absolute -top-3 left-5 h-12 w-6 -rotate-6" />

              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#7a1f1f]/35 pb-2">
                <h3
                  id={`stmt-${stmt.id}`}
                  className="font-heading text-xl text-[#2b2118]"
                >
                  {stmt.witness}.
                </h3>
                <span className="font-typewriter text-[10px] tracking-[0.2em] text-[#544231] uppercase">
                  {stmt.folio} · {isHand ? "Holograph" : "Clerk Transcript"}
                </span>
              </div>

              <p
                className={
                  isHand
                    ? "font-hand text-[22px] leading-[30px] text-[#241b13] sm:text-[24px]"
                    : "font-typewriter text-sm leading-[30px] text-[#2b2118] sm:text-[15px]"
                }
              >
                {stmt.text}
              </p>

              <div className="mt-4 flex items-center justify-end gap-2">
                <span className="font-typewriter text-[10px] tracking-widest text-[#544231] uppercase">
                  Signed:
                </span>
                <span className="font-hand text-xl text-[#2b2118] underline decoration-[#7b6138]/60 underline-offset-4">
                  {stmt.witness}
                </span>
              </div>
            </article>
            {idx < page3.statements.length - 1 && (
              <OrnamentalDivider glyph="✦" className="my-2 opacity-65" />
            )}
          </React.Fragment>
        );
      })}
    </section>
  );
}
