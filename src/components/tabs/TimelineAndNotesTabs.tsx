"use client";

import React, { useState } from "react";
import { Feather, BookOpen } from "lucide-react";
import type { PublicStoryContent } from "@/lib/types";
import { OrnamentalDivider, PaperClipSvg } from "../VintageOrnaments";

interface TimelineTabProps {
  page5: PublicStoryContent["page5"];
  timelineNotes: Record<string, string>;
  onChangeTimelineNote: (entryId: string, value: string) => void;
  saveStatus: "idle" | "saving" | "saved" | "offline";
}

export function TimelineTab({
  page5,
  timelineNotes,
  onChangeTimelineNote,
  saveStatus,
}: TimelineTabProps) {
  const [annotateMode, setAnnotateMode] = useState(false);

  const annotatedCount = Object.values(timelineNotes).filter(
    (v) => v.trim().length > 0
  ).length;

  return (
    <article
      aria-labelledby="timeline-heading"
      className="animate-sheet-reveal parchment-sheet paper-grain relative mx-auto max-w-3xl px-6 py-8 sm:px-11 sm:py-10"
    >
      <div
        aria-hidden="true"
        className="foxing-spots pointer-events-none absolute inset-0 opacity-70"
      />
      <PaperClipSvg className="absolute -top-3 right-10 h-14 w-7 rotate-6" />

      <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#2b2118]/75 pb-5">
        <div>
          <p className="font-typewriter text-[10px] tracking-[0.22em] text-[#7a1f1f] uppercase">
            Preliminary Chronology · 14 December 1928
          </p>
          <h2
            id="timeline-heading"
            className="font-heading mt-1 text-2xl text-[#2b2118] sm:text-3xl"
          >
            {page5.heading}
          </h2>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={annotateMode}
          onClick={() => setAnnotateMode((v) => !v)}
          className={`font-typewriter inline-flex cursor-pointer items-center gap-2 rounded-[2px] border px-3.5 py-2 text-xs tracking-wider uppercase shadow-sm transition ${
            annotateMode
              ? "border-[#4b1010] bg-[#7a1f1f] text-[#f5ead0]"
              : "border-[#6c531c] bg-[#e9d9b4] text-[#2b2118] hover:bg-[#dec795]"
          }`}
        >
          <Feather className="h-3.5 w-3.5" aria-hidden="true" />
          Annotate with my notes
        </button>
      </header>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#544231]">
        <p className="font-body italic">
          {annotateMode
            ? "Margin spaces opened below each entry. Your pencil notes file themselves automatically."
            : `${annotatedCount} ${annotatedCount === 1 ? "entry holds" : "entries hold"} a personal annotation. Toggle above to write or edit notes.`}
        </p>
        {annotateMode && (
          <span className="font-typewriter text-[10px] tracking-widest uppercase">
            {saveStatus === "saving"
              ? "Filing ink…"
              : saveStatus === "offline"
                ? "Held on desk (local copy)"
                : "Filed"}
          </span>
        )}
      </div>

      {/* Vertical Victorian police chronology */}
      <ol className="relative mt-7 ml-3 space-y-5 border-l-2 border-[#7b6138]/75 pl-6 sm:ml-6 sm:pl-8">
        {page5.entries.map((entry) => {
          const note = timelineNotes[entry.id] ?? "";
          const hasNote = note.trim().length > 0;
          return (
            <li key={entry.id} className="relative">
              {/* Brass timeline node */}
              <span
                aria-hidden="true"
                className={`absolute -left-[31px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-[#2b2118] sm:-left-[39px] ${
                  hasNote ? "bg-[#7a1f1f]" : "bg-[#d4b468]"
                }`}
              />

              <div className="rounded-[2px] border border-[#8e7448]/45 bg-[#f5edd9]/80 px-4 py-3 shadow-[0_2px_6px_rgba(0,0,0,0.08)]">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-typewriter text-sm leading-relaxed text-[#2b2118] sm:text-[15px]">
                    <span className="font-normal text-[#7a1f1f]">
                      {entry.time}
                    </span>{" "}
                    — {entry.event}
                  </p>
                  {!annotateMode && hasNote && (
                    <button
                      type="button"
                      onClick={() => setAnnotateMode(true)}
                      className="font-hand cursor-pointer text-base text-[#7a1f1f] underline decoration-dotted underline-offset-2"
                      title="Show your margin note"
                    >
                      (note attached)
                    </button>
                  )}
                </div>

                {/* Read-only margin preview if note exists and toggle is off */}
                {!annotateMode && hasNote && (
                  <p className="font-hand mt-1.5 border-t border-dashed border-[#a8863a]/55 pt-1.5 text-lg leading-snug text-[#2f4a3a]">
                    ✎ {note}
                  </p>
                )}

                {/* Editable note field when "Annotate with my notes" is ON */}
                {annotateMode && (
                  <div className="mt-2.5 border-t border-dashed border-[#a8863a]/70 pt-2">
                    <label
                      htmlFor={`tl-note-${entry.id}`}
                      className="font-typewriter block text-[10px] tracking-widest text-[#544231] uppercase"
                    >
                      Detective&apos;s margin note ({entry.time}):
                    </label>
                    <textarea
                      id={`tl-note-${entry.id}`}
                      rows={2}
                      value={note}
                      onChange={(e) =>
                        onChangeTimelineNote(entry.id, e.target.value)
                      }
                      placeholder="Jot a clock check, discrepancy, or cross-reference…"
                      className="font-hand mt-1 w-full rounded-[2px] border border-[#a8863a]/70 bg-[#fbf5e6] px-2.5 py-1 text-lg leading-snug text-[#2b2118] placeholder:text-[#88745e]"
                    />
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </article>
  );
}

interface InvestigatorsNotesTabProps {
  page6: PublicStoryContent["page6"];
  questionNotes: Record<string, string>;
  notebookText: string;
  onChangeQuestionNote: (questionId: string, value: string) => void;
  onChangeNotebook: (value: string) => void;
  saveStatus: "idle" | "saving" | "saved" | "offline";
}

export function InvestigatorsNotesTab({
  page6,
  questionNotes,
  notebookText,
  onChangeQuestionNote,
  onChangeNotebook,
  saveStatus,
}: InvestigatorsNotesTabProps) {
  const answeredCount = Object.values(questionNotes).filter(
    (v) => v.trim().length > 0
  ).length;

  return (
    <div className="animate-sheet-reveal grid gap-7 xl:grid-cols-[minmax(0,1.45fr)_minmax(290px,0.85fr)]">
      {/* Left: Verbatim 13 Investigator's Questions */}
      <article
        aria-labelledby="notes-heading"
        className="parchment-sheet paper-grain relative px-6 py-8 sm:px-10 sm:py-10"
      >
        <div
          aria-hidden="true"
          className="foxing-spots pointer-events-none absolute inset-0 opacity-65"
        />
        <PaperClipSvg className="absolute -top-3 left-8 h-12 w-6 -rotate-6" />

        <header className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-[#2b2118]/75 pb-4">
          <div>
            <p className="font-typewriter text-[10px] tracking-[0.22em] text-[#7a1f1f] uppercase">
              Working Queries · 13 Points of Inquiry
            </p>
            <h2
              id="notes-heading"
              className="font-heading mt-1 text-2xl text-[#2b2118] sm:text-3xl"
            >
              {page6.heading}
            </h2>
          </div>
          <div className="text-right">
            <span className="font-typewriter block border border-[#6c531c]/60 bg-[#e7d7b3] px-2.5 py-1 text-[11px] text-[#2b2118]">
              Noted: {answeredCount} / 13
            </span>
            <span className="font-typewriter mt-1 block text-[10px] tracking-widest text-[#544231] uppercase">
              {saveStatus === "saving"
                ? "Filing…"
                : saveStatus === "offline"
                  ? "Local copy"
                  : "Auto-saved"}
            </span>
          </div>
        </header>

        <div className="mt-6 space-y-7">
          {page6.groups.map((group) => (
            <section key={group.title}>
              <h3 className="font-heading small-caps border-b border-[#a8863a]/75 pb-1 text-xl text-[#7a1f1f]">
                {group.title}
              </h3>
              <ol className="mt-4 space-y-4">
                {group.questions.map((q) => (
                  <li key={q.id} className="space-y-1.5">
                    <label
                      htmlFor={`note-${q.id}`}
                      className="font-body flex items-baseline gap-2.5 text-lg text-[#2b2118]"
                    >
                      <span className="font-typewriter shrink-0 text-xs text-[#7a1f1f]">
                        {String(q.number).padStart(2, "0")}.
                      </span>
                      <span>{q.text}</span>
                    </label>
                    <textarea
                      id={`note-${q.id}`}
                      rows={2}
                      value={questionNotes[q.id] ?? ""}
                      onChange={(e) =>
                        onChangeQuestionNote(q.id, e.target.value)
                      }
                      placeholder="Write your working deduction here…"
                      className="lined-paper font-hand w-full rounded-[2px] border border-[#8e7448]/60 py-1 pr-3 pl-12 text-xl leading-[30px] text-[#2b2118] shadow-inner placeholder:text-[#88745e]"
                    />
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>

        <OrnamentalDivider glyph="❦" />

        <blockquote className="aged-tan-sheet border-l-4 border-[#2f4a3a] px-5 py-3.5 font-body text-lg italic text-[#2b2118]">
          {page6.reminder}
        </blockquote>
      </article>

      {/* Right: Synced Free-Form Pocket Notebook */}
      <aside
        aria-labelledby="pocket-notebook-heading"
        className="xl:sticky xl:top-6 xl:self-start"
      >
        <div className="tilt-pos-sm overflow-hidden rounded-sm border-2 border-[#3f2c1b] bg-[#2a1d13] p-2 shadow-[0_12px_28px_rgba(0,0,0,0.45)]">
          <div className="lined-paper relative min-h-[420px] border border-[#7b6138] py-5 pr-4 pl-13">
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-[#7a1f1f]/40 pb-2">
              <div className="flex items-center gap-2">
                <BookOpen
                  className="h-4 w-4 text-[#7a1f1f]"
                  aria-hidden="true"
                />
                <h3
                  id="pocket-notebook-heading"
                  className="font-heading text-lg text-[#2b2118]"
                >
                  Pocket Notebook
                </h3>
              </div>
              <span className="font-typewriter text-[9.5px] tracking-widest text-[#544231] uppercase">
                Synced w/ Board
              </span>
            </div>
            <label htmlFor="freeform-notebook-tab" className="sr-only">
              Free-form handwritten detective notebook
            </label>
            <textarea
              id="freeform-notebook-tab"
              rows={14}
              value={notebookText}
              onChange={(e) => onChangeNotebook(e.target.value)}
              placeholder="Scratch notes, clock offsets, initials, theories…"
              className="font-hand w-full resize-y bg-transparent text-[22px] leading-[30px] text-[#241b13] focus:outline-none placeholder:text-[#86725c]"
            />
          </div>
        </div>
      </aside>
    </div>
  );
}
