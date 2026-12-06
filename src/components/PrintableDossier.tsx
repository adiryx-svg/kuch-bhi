"use client";

import React from "react";
import type { ProgressState, PublicStoryContent } from "@/lib/types";

/** Clean black-on-white printable briefing & evidence list (strictly public story only). */
export function PrintableDossier({
  content,
  progress,
}: {
  content: PublicStoryContent;
  progress: ProgressState;
}) {
  const examined = new Set(progress.examinedItems);

  return (
    <div className="print-only font-serif-body text-[11pt] leading-[1.45] text-black">
      <header className="mb-6 border-b-2 border-black pb-3 text-center">
        <h1 className="text-2xl font-bold tracking-wider uppercase">
          {content.meta.title}
        </h1>
        <p className="italic">{content.meta.subtitle}</p>
        <p className="mt-1 font-mono text-xs">
          {content.meta.dateline} · Case No. {content.meta.caseNumber} ·{" "}
          {content.meta.office}
        </p>
      </header>

      <section className="mb-6">
        <h2 className="mb-2 border-b border-black pb-1 text-base font-bold uppercase">
          {content.page0.heading}
        </h2>
        <p className="font-mono text-xs font-bold">{content.page0.classification}</p>
        <p className="mt-1 font-mono text-xs">{content.page0.to}</p>
        {content.page0.paragraphs.map((p, i) => (
          <p key={i} className="mt-2">
            {p}
          </p>
        ))}
        <p className="mt-3 font-bold">{content.page0.rulesHeading}</p>
        <ol className="mt-1 list-decimal pl-6">
          {content.page0.rules.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ol>
        <p className="mt-3 font-bold">{content.page0.closing}</p>
        <p className="text-sm">{content.page0.signature}</p>
      </section>

      <section className="mb-6">
        <h2 className="mb-2 border-b border-black pb-1 text-base font-bold uppercase">
          {content.page1.heading}
        </h2>
        <p className="font-mono text-xs">{content.page1.headerLine}</p>
        <p className="mt-2">
          <strong>{content.page1.discoveryHeading}.</strong>{" "}
          {content.page1.discovery}
        </p>
        <p className="mt-2 font-bold">{content.page1.roomHeading}</p>
        <ul className="list-disc pl-6">
          {content.page1.roomItems.map((it, i) => (
            <li key={i}>{it}</li>
          ))}
        </ul>
        <p className="mt-2">
          <strong>{content.page1.medicalHeading}.</strong> {content.page1.medical}
        </p>
        <p className="mt-1">
          <strong>{content.page1.conditionsHeading}.</strong>{" "}
          {content.page1.conditions}
        </p>
        <p className="mt-1">
          <strong>{content.page1.conclusionHeading}.</strong>{" "}
          {content.page1.conclusion}
        </p>
      </section>

      <section className="mb-6">
        <h2 className="mb-2 border-b border-black pb-1 text-base font-bold uppercase">
          {content.page4.heading}
        </h2>
        {content.page4.items.map((item) => (
          <div key={item.id} className="print-card">
            <p>
              <span className="font-mono text-xs">
                [{examined.has(item.id) ? "X" : " "}]
              </span>{" "}
              <strong>
                {item.id} — {item.title}.
              </strong>{" "}
              {item.text}
            </p>
          </div>
        ))}
      </section>

      <section className="mb-6">
        <h2 className="mb-2 border-b border-black pb-1 text-base font-bold uppercase">
          {content.page5.heading}
        </h2>
        <ul className="space-y-1">
          {content.page5.entries.map((entry) => (
            <li key={entry.id}>
              <strong>{entry.time}</strong> — {entry.event}
              {progress.timelineNotes[entry.id]?.trim() && (
                <div className="pl-5 text-sm italic">
                  Note: {progress.timelineNotes[entry.id]}
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>

      {progress.notebookText.trim().length > 0 && (
        <section>
          <h2 className="mb-2 border-b border-black pb-1 text-base font-bold uppercase">
            Detective Missi&apos;s Notes
          </h2>
          <p className="whitespace-pre-wrap text-sm">{progress.notebookText}</p>
        </section>
      )}
    </div>
  );
}
