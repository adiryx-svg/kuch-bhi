"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ArrowRight, FastForward } from "lucide-react";
import type { PublicStoryContent } from "@/lib/types";
import {
  OrnamentalDivider,
  PaperClipSvg,
  RubberStamp,
} from "../VintageOrnaments";

interface BriefingTabProps {
  meta: PublicStoryContent["meta"];
  page0: PublicStoryContent["page0"];
  hasSeenBriefing: boolean;
  onMarkBriefingSeen: () => void;
  onNextTab: () => void;
}

export function BriefingTab({
  meta,
  page0,
  hasSeenBriefing,
  onMarkBriefingSeen,
  onNextTab,
}: BriefingTabProps) {
  const fullStream = useMemo(() => {
    return [
      page0.paragraphs[0],
      page0.paragraphs[1],
      page0.rulesHeading,
      ...page0.rules,
      page0.closing,
      page0.signature,
    ].join("\n");
  }, [page0]);

  const [charCount, setCharCount] = useState(() =>
    hasSeenBriefing ? fullStream.length : 0
  );
  const [skipped, setSkipped] = useState(() => hasSeenBriefing);

  useEffect(() => {
    if (skipped) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches || hasSeenBriefing) {
      const doneTimer = window.setTimeout(() => {
        setSkipped(true);
        setCharCount(fullStream.length);
        onMarkBriefingSeen();
      }, 0);
      return () => window.clearTimeout(doneTimer);
    }
    if (charCount >= fullStream.length) {
      onMarkBriefingSeen();
      return;
    }
    const timer = window.setTimeout(() => {
      setCharCount((c) => Math.min(fullStream.length, c + 5));
    }, 18);
    return () => window.clearTimeout(timer);
  }, [charCount, fullStream.length, hasSeenBriefing, skipped, onMarkBriefingSeen]);

  const isTyping = !skipped && charCount < fullStream.length;

  // Slice individual verbatim segments strictly preserving character lengths
  const segments = useMemo(() => {
    const raw = [
      page0.paragraphs[0],
      page0.paragraphs[1],
      page0.rulesHeading,
      ...page0.rules,
      page0.closing,
      page0.signature,
    ];
    let cursor = 0;
    return raw.map((seg) => {
      const start = cursor;
      cursor += seg.length + 1; // +1 for \n separator
      if (skipped) return seg;
      const visible = Math.max(0, Math.min(seg.length, charCount - start));
      return seg.slice(0, visible);
    });
  }, [page0, charCount, skipped]);

  const handleSkip = () => {
    setSkipped(true);
    setCharCount(fullStream.length);
    onMarkBriefingSeen();
  };

  return (
    <article
      aria-labelledby="briefing-heading"
      className="animate-sheet-reveal parchment-sheet paper-grain uneven-edge relative mx-auto max-w-3xl overflow-hidden px-6 py-8 sm:px-12 sm:py-12"
    >
      <div
        aria-hidden="true"
        className="foxing-spots pointer-events-none absolute inset-0 opacity-75"
      />
      <div
        aria-hidden="true"
        className="coffee-ring -top-10 -right-10 h-40 w-40 opacity-65"
      />
      <PaperClipSvg className="absolute -top-2 left-8 h-14 w-7 -rotate-3" />

      {/* Top masthead */}
      <header className="relative border-b-2 border-[#2b2118]/70 pb-5 text-center">
        <p className="font-typewriter text-[11px] tracking-[0.26em] text-[#544231] uppercase">
          {meta.dateline} · Case No. {meta.caseNumber}
        </p>
        <h2
          id="briefing-heading"
          className="font-heading mt-2 text-3xl tracking-wide text-[#2b2118] sm:text-4xl"
        >
          {meta.title}
        </h2>
        <p className="font-body mt-1 text-lg italic text-[#4a3929]">
          {meta.subtitle}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <RubberStamp
            text={page0.classificationStamp}
            rotateClass="-rotate-2"
            size="md"
          />
          {isTyping && (
            <button
              type="button"
              onClick={handleSkip}
              className="font-typewriter inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#6c531c] bg-[#e6d6b0] px-3 py-1 text-[11px] tracking-wider text-[#2b2118] uppercase shadow-sm transition hover:bg-[#dac493]"
            >
              <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
              Skip transcription
            </button>
          )}
        </div>
      </header>

      {/* Dispatch metadata line */}
      <div className="mt-6 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#a8863a]/50 pb-3">
        <p className="font-typewriter text-xs tracking-wider text-[#7a1f1f] uppercase">
          {page0.classification}
        </p>
        <p className="font-typewriter text-sm font-normal text-[#2b2118]">
          {page0.to}
        </p>
      </div>

      {/* Screen reader full text so AT never stutters during typewriter */}
      <div className="sr-only">
        {page0.paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        <p>{page0.rulesHeading}</p>
        <ol>
          {page0.rules.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ol>
        <p>{page0.closing}</p>
        <p>{page0.signature}</p>
      </div>

      {/* Verbatim Page 0 visual display */}
      <div aria-hidden={isTyping ? "true" : undefined} className="mt-6 space-y-5">
        <p className="font-body drop-cap min-h-[4.5rem] text-lg leading-relaxed text-[#2b2118] sm:text-xl sm:leading-[1.78]">
          {segments[0]}
        </p>
        <p className="font-body min-h-[3.5rem] text-lg leading-relaxed text-[#2b2118] sm:text-xl sm:leading-[1.78]">
          {segments[1]}
        </p>

        <OrnamentalDivider glyph="✦  ❦  ⁂" />

        <section className="aged-tan-sheet relative border-l-4 border-[#7a1f1f] px-5 py-5 sm:px-7">
          <h3 className="font-heading small-caps min-h-[1.75rem] text-xl text-[#2b2118]">
            {segments[2]}
          </h3>
          <ol className="mt-3 space-y-3">
            {page0.rules.map((_, idx) => {
              const text = segments[3 + idx];
              return (
                <li
                  key={idx}
                  className="font-body flex min-h-[1.75rem] items-baseline gap-3 text-lg text-[#2b2118] sm:text-xl"
                >
                  <span className="font-typewriter shrink-0 text-sm text-[#7a1f1f]">
                    {["I.", "II.", "III."][idx]}
                  </span>
                  <span className="italic">{text}</span>
                </li>
              );
            })}
          </ol>
        </section>

        <div className="pt-4 text-center sm:text-right">
          <p className="font-heading min-h-[2rem] text-2xl text-[#2b2118]">
            {segments[6]}
          </p>
          <p className="font-typewriter mt-2 min-h-[1.25rem] text-xs tracking-[0.16em] text-[#544231] uppercase">
            {segments[7]}
          </p>
        </div>
      </div>

      {/* Bottom cue */}
      <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-[#a8863a]/50 pt-5">
        <span className="font-typewriter text-[11px] tracking-widest text-[#544231] uppercase">
          {page0.heading}
        </span>
        <button
          type="button"
          onClick={onNextTab}
          className="font-typewriter inline-flex cursor-pointer items-center gap-2 rounded-[2px] border border-[#2b2118] bg-[#2f4a3a] px-4 py-2 text-xs tracking-[0.14em] text-[#f1e6cc] uppercase shadow-sm transition hover:bg-[#23392c]"
        >
          Turn to Crime Scene Report
          <ArrowRight className="h-3.5 w-3.5 text-[#dfc17a]" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

interface CrimeSceneTabProps {
  page1: PublicStoryContent["page1"];
  onOpenEvidence: (evId: string) => void;
  onNextTab: () => void;
}

export function CrimeSceneTab({
  page1,
  onOpenEvidence,
  onNextTab,
}: CrimeSceneTabProps) {
  return (
    <article
      aria-labelledby="crime-scene-heading"
      className="animate-sheet-reveal parchment-sheet paper-grain fold-crease-h tilt-neg-sm relative mx-auto max-w-3xl px-6 py-8 sm:px-11 sm:py-10"
    >
      <div
        aria-hidden="true"
        className="foxing-spots pointer-events-none absolute inset-0 opacity-75"
      />
      <div
        aria-hidden="true"
        className="coffee-ring right-10 bottom-14 h-32 w-32 opacity-55"
      />
      <PaperClipSvg className="absolute -top-3 right-12 h-14 w-7 rotate-12" />

      {/* Ruled 1928 police report header */}
      <header className="border-y-2 border-[#2b2118] py-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-typewriter text-[10px] tracking-[0.22em] text-[#544231] uppercase">
              Northumberland Constabulary · Form C-19
            </p>
            <h2
              id="crime-scene-heading"
              className="font-typewriter mt-1 text-xl tracking-wider text-[#2b2118] uppercase sm:text-2xl"
            >
              {page1.heading}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <RubberStamp
              text="CLASSIFIED"
              rotateClass="-rotate-6"
              size="sm"
            />
            <div className="border-2 border-[#2b2118] bg-[#e9d9b4] px-3 py-1.5 text-right">
              <span className="font-typewriter block text-[9px] tracking-[0.2em] text-[#544231] uppercase">
                Case No.
              </span>
              <span className="font-typewriter text-sm font-normal tracking-wider text-[#7a1f1f]">
                {page1.caseNo}
              </span>
            </div>
          </div>
        </div>

        {/* Boxed metadata line (verbatim fields) */}
        <p className="font-typewriter mt-3 border-t border-dashed border-[#6c531c]/70 pt-2.5 text-xs leading-relaxed text-[#2b2118]">
          {page1.headerLine}
        </p>
      </header>

      {/* Report body (typewritten police dossier voice) */}
      <div className="mt-7 space-y-6">
        <section>
          <h3 className="font-typewriter mb-2 inline-block border-b-2 border-[#7a1f1f]/70 pb-0.5 text-xs tracking-[0.18em] text-[#7a1f1f] uppercase">
            {page1.discoveryHeading}
          </h3>
          <p className="font-typewriter text-sm leading-[1.9] text-[#2b2118] sm:text-[15px]">
            {page1.discovery}
          </p>
        </section>

        <section className="border border-[#7b6138]/55 bg-[#eae0c4]/70 p-4 sm:p-6">
          <h3 className="font-typewriter mb-3 text-xs tracking-[0.18em] text-[#7a1f1f] uppercase">
            {page1.roomHeading}
          </h3>
          <ul className="space-y-2.5">
            {page1.roomItems.map((item, idx) => {
              const hasEv06 = item.includes("Evidence 06");
              return (
                <li
                  key={idx}
                  className="font-typewriter flex items-start gap-2.5 text-sm leading-[1.8] text-[#2b2118]"
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-[#7a1f1f]"
                  >
                    •
                  </span>
                  <span>
                    {item}
                    {hasEv06 && (
                      <button
                        type="button"
                        onClick={() => onOpenEvidence("EV-06")}
                        className="ml-2 inline-block cursor-pointer border-b border-[#7a1f1f] text-xs text-[#7a1f1f] hover:text-[#561313]"
                      >
                        [Inspect EV-06]
                      </button>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <div className="grid gap-6 sm:grid-cols-2">
          <section className="border-t border-[#7b6138]/55 pt-4">
            <h3 className="font-typewriter mb-2 text-xs tracking-[0.18em] text-[#7a1f1f] uppercase">
              {page1.medicalHeading}
            </h3>
            <p className="font-typewriter text-sm leading-[1.85] text-[#2b2118]">
              {page1.medical}
            </p>
          </section>

          <section className="border-t border-[#7b6138]/55 pt-4">
            <h3 className="font-typewriter mb-2 text-xs tracking-[0.18em] text-[#7a1f1f] uppercase">
              {page1.conditionsHeading}
            </h3>
            <p className="font-typewriter text-sm leading-[1.85] text-[#2b2118]">
              {page1.conditions}
            </p>
          </section>
        </div>

        <OrnamentalDivider glyph="❦" className="my-4" />

        <section className="border-2 border-[#7a1f1f]/65 bg-[#f4e8cd] px-5 py-4">
          <h3 className="font-typewriter mb-1.5 text-xs tracking-[0.2em] text-[#7a1f1f] uppercase">
            {page1.conclusionHeading}
          </h3>
          <p className="font-typewriter text-sm leading-[1.85] text-[#2b2118] sm:text-[15px]">
            {page1.conclusion}
          </p>
        </section>
      </div>

      <footer className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#a8863a]/50 pt-4">
        <p className="font-hand text-lg text-[#544231]">
          Filed 15 Dec 1928 — Ashcombe Hall
        </p>
        <button
          type="button"
          onClick={onNextTab}
          className="font-typewriter inline-flex cursor-pointer items-center gap-2 rounded-[2px] border border-[#2b2118] bg-[#2f4a3a] px-4 py-2 text-xs tracking-[0.14em] text-[#f1e6cc] uppercase shadow-sm transition hover:bg-[#23392c]"
        >
          Inspect Suspect Profiles
          <ArrowRight className="h-3.5 w-3.5 text-[#dfc17a]" aria-hidden="true" />
        </button>
      </footer>
    </article>
  );
}
