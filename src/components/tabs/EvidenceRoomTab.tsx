"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  LampDesk,
  Pin,
  Search,
  X,
} from "lucide-react";
import type { EvidenceItem, PublicStoryContent } from "@/lib/types";
import { EvidenceTag, PaperClipSvg, RubberStamp } from "../VintageOrnaments";

const CARD_TILTS = [
  "tilt-neg-sm",
  "tilt-pos-sm",
  "tilt-neg-md",
  "tilt-pos-md",
  "tilt-neg-sm",
  "tilt-pos-sm",
];

function ArtefactGlyph({ item }: { item: EvidenceItem }) {
  switch (item.artefactType) {
    case "bottle-label":
      return (
        <svg viewBox="0 0 120 76" className="h-16 w-24" aria-hidden="true">
          <rect x="48" y="6" width="24" height="10" rx="2" fill="#8b6b43" stroke="#2b2118" strokeWidth="1.4" />
          <path d="M51 16 L69 16 L71 25 C79 28 84 34 84 42 L84 66 C84 70 80 72 76 72 L44 72 C40 72 36 70 36 66 L36 42 C36 34 41 28 49 25 Z" fill="#5e3618" stroke="#2b2118" strokeWidth="1.6" />
          <path d="M38 52 L82 52 L82 66 C82 69 79 70 76 70 L44 70 C41 70 38 69 38 66 Z" fill="#3b1d0b" opacity="0.65" />
          <rect x="42" y="34" width="36" height="24" fill="#f1e6cc" stroke="#2b2118" strokeWidth="1" />
          <text x="60" y="43" textAnchor="middle" fontSize="5.2" fontFamily="monospace" fill="#2b2118">DR E. VANE</text>
          <text x="60" y="50" textAnchor="middle" fontSize="4.6" fontFamily="monospace" fill="#7a1f1f">DIGITALIS</text>
          <line x1="46" y1="54" x2="74" y2="54" stroke="#544231" strokeWidth="0.7" />
          {/* Single grey fibre near cork */}
          <path d="M70 14 Q77 12 80 17" fill="none" stroke="#8c8c88" strokeWidth="1.2" />
        </svg>
      );
    case "watch-tag":
      return (
        <svg viewBox="0 0 120 76" className="h-16 w-24" aria-hidden="true">
          <circle cx="60" cy="11" r="6" fill="none" stroke="#a8863a" strokeWidth="2.4" />
          <rect x="55" y="14" width="10" height="5" fill="#8b6c2a" stroke="#2b2118" strokeWidth="1" />
          <circle cx="60" cy="44" r="26" fill="#d4b468" stroke="#4a3610" strokeWidth="2" />
          <circle cx="60" cy="44" r="21" fill="#f5ecd8" stroke="#2b2118" strokeWidth="1.2" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <line
              key={deg}
              x1={60 + 16 * Math.sin((deg * Math.PI) / 180)}
              y1={44 - 16 * Math.cos((deg * Math.PI) / 180)}
              x2={60 + 19 * Math.sin((deg * Math.PI) / 180)}
              y2={44 - 19 * Math.cos((deg * Math.PI) / 180)}
              stroke="#2b2118"
              strokeWidth={deg % 90 === 0 ? "1.6" : "0.8"}
            />
          ))}
          {/* Hands stopped at 9:17 */}
          <line x1="60" y1="44" x2="46" y2="41" stroke="#2b2118" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="60" y1="44" x2="76" y2="48" stroke="#7a1f1f" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="60" cy="44" r="2" fill="#2b2118" />
        </svg>
      );
    case "clock-note":
      return (
        <svg viewBox="0 0 120 76" className="h-16 w-24" aria-hidden="true">
          <rect x="42" y="6" width="36" height="64" rx="3" fill="#4a311e" stroke="#2b2118" strokeWidth="1.6" />
          <circle cx="60" cy="24" r="11" fill="#f1e6cc" stroke="#a8863a" strokeWidth="1.8" />
          <line x1="60" y1="24" x2="54" y2="21" stroke="#2b2118" strokeWidth="1.5" />
          <line x1="60" y1="24" x2="60" y2="16" stroke="#2b2118" strokeWidth="1.1" />
          <rect x="49" y="39" width="22" height="24" fill="#23160c" stroke="#a8863a" strokeWidth="1" />
          <line x1="60" y1="40" x2="63" y2="57" stroke="#d4b468" strokeWidth="1.2" />
          <circle cx="63" cy="58" r="3.6" fill="#d4b468" />
          <text x="95" y="42" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#7a1f1f">-7m</text>
        </svg>
      );
    case "key-tag":
      return (
        <svg viewBox="0 0 120 76" className="h-16 w-24" aria-hidden="true">
          <circle cx="34" cy="38" r="14" fill="none" stroke="#9e7b31" strokeWidth="4.5" />
          <circle cx="34" cy="38" r="14" fill="none" stroke="#3e2d0e" strokeWidth="1" />
          <circle cx="34" cy="38" r="6" fill="none" stroke="#dfc17a" strokeWidth="1.4" />
          <line x1="48" y1="38" x2="96" y2="38" stroke="#9e7b31" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M80 38 V52 H86 V45 H91 V52 H95 V38" fill="#9e7b31" stroke="#3e2d0e" strokeWidth="1" />
        </svg>
      );
    case "sketch-card":
      return (
        <svg viewBox="0 0 120 76" className="h-16 w-24" aria-hidden="true">
          <rect x="16" y="8" width="44" height="58" fill="#efe4c8" stroke="#544231" strokeWidth="1.4" />
          <line x1="38" y1="8" x2="38" y2="66" stroke="#544231" strokeWidth="1.2" />
          <line x1="16" y1="37" x2="60" y2="37" stroke="#544231" strokeWidth="1.2" />
          {/* Muddy cat paw print */}
          <g fill="#5b4028" opacity="0.82" transform="translate(76,26)">
            <ellipse cx="12" cy="18" rx="8" ry="6.5" />
            <circle cx="4" cy="9" r="3" />
            <circle cx="10" cy="5.5" r="3" />
            <circle cx="16.5" cy="6" r="3" />
            <circle cx="21" cy="10.5" r="2.8" />
          </g>
        </svg>
      );
    case "burned-scrap":
      return (
        <div className="charred-scrap flex h-16 w-full max-w-[175px] items-center justify-center px-4 text-center">
          <span className="font-hand text-[13px] leading-tight text-[#2b2118]">
            …B. has been in my papers…
          </span>
        </div>
      );
    case "pharmacy-ledger":
    case "duty-book":
    case "garden-ledger":
    case "diary-log":
      return (
        <div className="ledger-paper relative flex h-16 w-28 flex-col justify-between border border-[#6c531c] p-2 shadow-inner">
          <div className="flex justify-between border-b border-[#7a1f1f]/40 pb-0.5 font-typewriter text-[7px] text-[#2b2118]">
            <span>{item.artefactType === "pharmacy-ledger" ? "11 DEC" : item.artefactType === "duty-book" ? "14 DEC" : item.artefactType === "garden-ledger" ? "8 DEC" : "11 DEC"}</span>
            <span className="text-[#7a1f1f]">FOLIO</span>
          </div>
          <div className="space-y-1 font-typewriter text-[7px] text-[#2b2118]/85">
            <div className="truncate">
              {item.artefactType === "pharmacy-ledger"
                ? 'Aconite — "J. C."'
                : item.artefactType === "duty-book"
                  ? "9:05 — Mr Cross"
                  : item.artefactType === "garden-ledger"
                    ? "Monkshood cut"
                    : "1:30–4:00 Dictation"}
            </div>
            <div className="truncate text-[#544231]">
              {item.artefactType === "pharmacy-ledger"
                ? 'Cash · "Carter"'
                : item.artefactType === "duty-book"
                  ? "10:42 — Door forced"
                  : item.artefactType === "garden-ledger"
                    ? "No recipient"
                    : "2:10 Car to village"}
            </div>
          </div>
        </div>
      );
    case "legal-deed":
      return (
        <div className="relative flex h-16 w-28 flex-col items-center justify-center border-2 border-double border-[#544231] bg-[#f2e6cb] px-2 shadow-sm">
          <div className="h-full w-1.5 bg-[#7a1f1f]/80 absolute left-3 top-0" />
          <span className="font-heading text-[10px] tracking-wider text-[#2b2118] uppercase">
            Last Will
          </span>
          <span className="font-typewriter text-[7px] text-[#7a1f1f]">
            1921 / 9 DEC
          </span>
        </div>
      );
    case "bank-bundle":
      return (
        <div className="relative flex h-16 w-28 items-center justify-center border border-[#6c531c] bg-[#e5d4ae] shadow-sm">
          <div className="absolute inset-x-0 top-1/2 h-0.5 bg-[#7a1f1f]/75" />
          <div className="absolute inset-y-0 left-1/2 w-0.5 bg-[#7a1f1f]/75" />
          <span className="relative rounded-full border border-[#544231] bg-[#f4ead3] px-2 py-0.5 font-typewriter text-[7.5px] text-[#2b2118]">
            J. CARTER
          </span>
        </div>
      );
    case "prescription":
      return (
        <div className="flex h-16 w-28 flex-col justify-between border border-dashed border-[#2f4a3a] bg-[#f5eedc] p-2">
          <span className="font-heading text-xs italic text-[#2f4a3a]">℞</span>
          <span className="font-typewriter text-[7px] leading-tight text-[#2b2118]">
            Six drops nightly · 21 days
          </span>
        </div>
      );
    default:
      return (
        <div className="lined-paper flex h-16 w-28 flex-col justify-center border border-[#7b6138]/70 px-3 shadow-sm">
          <span className="font-hand text-xs leading-tight text-[#2b2118]">
            {item.id === "EV-05"
              ? "Tomorrow I intend…"
              : "Before the fifteenth…"}
          </span>
        </div>
      );
  }
}

/** Interactive EV-11 Servants' Duty Book with authentic Raking Light lamp toggle */
function DutyBookArtefact() {
  const [lampOn, setLampOn] = useState(false);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-[#6c531c]/60 bg-[#2a1d13] px-4 py-2.5 text-[#f1e6cc]">
        <div className="flex items-center gap-2">
          <LampDesk
            className={`h-4 w-4 transition-colors ${lampOn ? "text-[#f2cc6c]" : "text-[#a8863a]"}`}
            aria-hidden="true"
          />
          <span className="font-typewriter text-xs tracking-wider uppercase">
            Desk Inspection Lamp · Raking Light
          </span>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={lampOn}
          onClick={() => setLampOn((v) => !v)}
          className={`font-typewriter inline-flex cursor-pointer items-center gap-2 rounded-[2px] border px-3 py-1 text-xs tracking-wider uppercase transition ${
            lampOn
              ? "border-[#f2cc6c] bg-[#c99b32] text-[#1c130b] shadow-[0_0_16px_rgba(242,204,108,0.55)]"
              : "border-[#a8863a] bg-[#3b291c] text-[#f1e6cc] hover:bg-[#4c3624]"
          }`}
        >
          <LampDesk className="h-3.5 w-3.5" aria-hidden="true" />
          {lampOn ? "Raking Light: ON" : "Shine Raking Light"}
        </button>
      </div>

      {/* Two-page spread of the servants' duty book */}
      <div
        className={`relative overflow-hidden rounded-[2px] border-2 border-[#46311d] shadow-[0_10px_28px_rgba(0,0,0,0.45)] transition-all duration-500 ${
          lampOn ? "bg-[#24180d]" : "bg-[#e7d7b3]"
        }`}
      >
        {/* Warm oblique lamp beam source indicator */}
        {lampOn && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -left-12 z-20 h-44 w-44 rounded-full blur-2xl"
            style={{
              background:
                "radial-gradient(circle, rgba(255,222,138,0.85) 0%, rgba(255,196,82,0.22) 55%, transparent 75%)",
            }}
          />
        )}

        <div
          className={`grid transition-all duration-500 sm:grid-cols-2 ${
            lampOn ? "brightness-[0.92] contrast-[1.18]" : ""
          }`}
        >
          {/* Left Page: Inked duty entries */}
          <div className="ledger-paper relative border-b border-[#5b4328]/50 p-5 sm:border-r sm:border-b-0 sm:p-6">
            <div className="mb-3 flex items-baseline justify-between border-b-2 border-[#2f4a3a]/60 pb-1.5">
              <span className="font-typewriter text-xs tracking-widest text-[#2b2118] uppercase">
                14 December 1928
              </span>
              <span className="font-typewriter text-[10px] text-[#544231]">
                p. 44
              </span>
            </div>

            <ul className="space-y-2.5 font-typewriter text-[13px] leading-[22px] text-[#35291e]">
              <li>
                <span className="inline-block w-14 text-[#544231]">8:45</span>—
                Sir Edmund to study.
              </li>
              {/* Overwritten 9 over earlier 5 in different ink */}
              <li
                className={`relative rounded-[2px] px-1 -mx-1 transition-all duration-500 ${
                  lampOn
                    ? "bg-[#ffe29a]/45 ring-1 ring-[#a8863a]/70"
                    : ""
                }`}
              >
                <span className="relative inline-block w-14 font-normal text-[#161a26]">
                  <span className="relative inline-block w-3 text-center">
                    {/* Earlier overwritten "5" indented underneath */}
                    <span
                      aria-hidden={!lampOn}
                      className={`font-hand pointer-events-none absolute -top-1 -left-0.5 text-[21px] font-bold transition-all duration-500 select-none ${
                        lampOn
                          ? "text-[#7a1f1f] opacity-95 drop-shadow-[1px_1px_0_rgba(255,236,184,0.9)]"
                          : "text-[#4a3c2c] opacity-[0.14]"
                      }`}
                    >
                      5
                    </span>
                    <span
                      className={`relative transition-opacity duration-500 ${
                        lampOn ? "text-[#141926]/85" : "text-[#141926]"
                      }`}
                    >
                      9
                    </span>
                  </span>
                  :05
                </span>
                <span className="text-[#181d2b]">
                  — Mr Cross requested access to study papers.
                </span>
                {lampOn && (
                  <span className="mt-0.5 block font-typewriter text-[10px] tracking-wider text-[#7a1f1f]">
                    [Different ink · &ldquo;9&rdquo; written over &ldquo;5&rdquo;]
                  </span>
                )}
              </li>
              <li>
                <span className="inline-block w-14 text-[#544231]">9:20</span>—
                Dinner service completed.
              </li>
              <li>
                <span className="inline-block w-14 text-[#544231]">9:35</span>—
                Mrs Bell returned silverware.
              </li>
              <li>
                <span className="inline-block w-14 text-[#544231]">10:20</span>—
                Eastern corridor checked.
              </li>
              <li>
                <span className="inline-block w-14 text-[#544231]">10:42</span>—
                Study door forced.
              </li>
            </ul>
          </div>

          {/* Right Facing Page: Half rubbed-out pencil entry */}
          <div className="ledger-paper relative flex min-h-[210px] flex-col justify-between p-5 shadow-[inset_10px_0_18px_rgba(43,33,24,0.14)] sm:p-6">
            <div className="mb-3 flex items-baseline justify-between border-b-2 border-[#2f4a3a]/60 pb-1.5">
              <span className="font-typewriter text-xs tracking-widest text-[#544231] uppercase">
                Memoranda (Facing Page)
              </span>
              <span className="font-typewriter text-[10px] text-[#544231]">
                p. 45
              </span>
            </div>

            <div className="relative my-auto py-8 text-center">
              {/* Rubber erasure smudge visible softly, sharpened by raking light */}
              <div
                aria-hidden="true"
                className={`mx-auto h-14 w-56 rounded-full transition-all duration-500 ${
                  lampOn
                    ? "bg-[#cbb588]/65 shadow-[inset_2px_2px_6px_rgba(52,34,16,0.28)]"
                    : "bg-[#d9c79e]/30"
                }`}
              />
              <p
                className={`font-hand -mt-12 text-2xl tracking-wide transition-all duration-500 sm:text-3xl ${
                  lampOn
                    ? "text-[#35322e] opacity-95 blur-0 drop-shadow-[1px_1px_0_rgba(255,235,178,0.85)]"
                    : "text-[#63594d] opacity-[0.13] blur-[0.7px] select-none"
                }`}
              >
                tea, 2 cups — Lady B.
              </p>
              <p className="font-typewriter mt-3 text-[10px] tracking-wider text-[#544231]">
                {lampOn
                  ? "[Half-rubbed-out pencil impression illuminated]"
                  : "Faint smudge across the ruled line — toggle raking light."}
              </p>
            </div>

            <div className="text-right font-typewriter text-[10px] text-[#544231]/80">
              Ashcombe Hall · Pantry Book
            </div>
          </div>
        </div>

        {/* Oblique lighting overlay */}
        {lampOn && (
          <div
            aria-hidden="true"
            className="raking-light-overlay pointer-events-none absolute inset-0 z-10"
          />
        )}
      </div>
    </div>
  );
}

/** Interactive EV-02 Pharmacy Ledger with brass magnifying glass cursor / zoom mode */
function PharmacyLedgerArtefact() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [loupeEnabled, setLoupeEnabled] = useState(true);
  const [staticZoom, setStaticZoom] = useState(false);
  const [pos, setPos] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
    visible: boolean;
  }>({
    x: 0,
    y: 0,
    width: 560,
    height: 260,
    visible: false,
  });

  const LOUPE_SIZE = 168;
  const ZOOM = 1.9;

  const updatePointer = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, clientY - rect.top));
    setPos({
      x,
      y,
      width: Math.max(1, rect.width),
      height: Math.max(1, rect.height),
      visible: true,
    });
  };

  const renderLedgerContent = (isZoomLayer = false, largeMode = false) => (
    <div
      className={`ledger-paper border-2 border-[#5b4328] p-4 sm:p-6 ${
        isZoomLayer ? "select-none" : ""
      }`}
    >
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-[#2f4a3a] pb-1.5">
        <span
          className={`font-heading tracking-wider text-[#2b2118] uppercase ${
            largeMode ? "text-xl" : "text-base"
          }`}
        >
          Ashcombe Village Apothecary · Poisons Register
        </span>
        <span
          className={`font-typewriter text-[#544231] ${
            largeMode ? "text-xs" : "text-[10px]"
          }`}
        >
          December 1928
        </span>
      </div>

      <div className="overflow-x-auto">
        <table
          className={`w-full border-collapse text-left font-typewriter leading-[1.6] text-[#2b2118] ${
            largeMode ? "text-sm" : "text-[11px]"
          }`}
        >
          <thead>
            <tr
              className={`border-b border-[#2f4a3a]/60 tracking-wider text-[#544231] uppercase ${
                largeMode ? "text-[11px]" : "text-[9px]"
              }`}
            >
              <th className="py-1.5 pr-2">Date</th>
              <th className="py-1.5 pr-2">Preparation</th>
              <th className="py-1.5 pr-2">Purchaser</th>
              <th className="py-1.5">Remarks</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-[#2f4a3a]/25">
              <td className="py-2 pr-2 align-top whitespace-nowrap">3 Dec</td>
              <td className="py-2 pr-2 align-top">Digitalis tincture</td>
              <td className="py-2 pr-2 align-top">Dr Marsh</td>
              <td
                className={`py-2 align-top text-[#4a3929] ${
                  largeMode ? "text-xs" : "text-[10px]"
                }`}
              >
                Account · Labelled bottle
              </td>
            </tr>
            <tr>
              <td className="py-2.5 pr-2 align-top whitespace-nowrap text-[#7a1f1f]">
                11 Dec
              </td>
              <td className="py-2.5 pr-2 align-top">Aconite tincture</td>
              <td className="py-2.5 pr-2 align-top">
                &ldquo;J. C.&rdquo; — &ldquo;Carter&rdquo;
              </td>
              <td
                className={`py-2.5 align-top leading-snug text-[#2b2118] ${
                  largeMode ? "text-xs" : "text-[9.5px]"
                }`}
              >
                Cash. Request for a plain glass bottle without a label.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="mt-3 border-t border-dashed border-[#6c531c]/70 pt-2.5">
        <p
          className={`font-typewriter tracking-widest text-[#7a1f1f] uppercase ${
            largeMode ? "text-[11px]" : "text-[8.5px]"
          }`}
        >
          Pharmacist&apos;s fine-print clerk note:
        </p>
        <p
          className={`font-hand mt-0.5 leading-snug text-[#2b2118] ${
            largeMode ? "text-[24px]" : "text-[14px]"
          }`}
        >
          Buyer gloved; man&apos;s tweed cap &amp; overcoat; low voice; smelled
          strongly of lavender water; gave the name &ldquo;Carter&rdquo;. Bulge
          under left glove suggested a large ring. Could not identify buyer.
        </p>
      </div>
    </div>
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[2px] border border-[#6c531c]/60 bg-[#2a1d13] px-4 py-2 text-[#f1e6cc]">
        <div className="flex items-center gap-2">
          <Search className="h-4 w-4 text-[#dfc17a]" aria-hidden="true" />
          <span className="font-typewriter text-xs tracking-wider uppercase">
            Apothecary Lens · Move across ledger
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={loupeEnabled && !staticZoom}
            onClick={() => {
              setLoupeEnabled((v) => !v);
              setStaticZoom(false);
            }}
            className={`font-typewriter cursor-pointer rounded-[2px] border px-2.5 py-1 text-[11px] tracking-wider uppercase transition ${
              loupeEnabled && !staticZoom
                ? "border-[#dfc17a] bg-[#a8863a] text-[#1c130b]"
                : "border-[#a8863a]/70 bg-[#3b291c] text-[#f1e6cc]"
            }`}
          >
            {loupeEnabled && !staticZoom ? "Loupe: ON" : "Loupe: OFF"}
          </button>
          <button
            type="button"
            aria-pressed={staticZoom}
            onClick={() => setStaticZoom((v) => !v)}
            className={`font-typewriter cursor-pointer rounded-[2px] border px-2.5 py-1 text-[11px] tracking-wider uppercase transition ${
              staticZoom
                ? "border-[#dfc17a] bg-[#a8863a] text-[#1c130b]"
                : "border-[#a8863a]/70 bg-[#3b291c] text-[#f1e6cc]"
            }`}
          >
            {staticZoom ? "Reset text size" : "Enlarge full page"}
          </button>
        </div>
      </div>

      <div
        ref={containerRef}
        onMouseMove={(e) => {
          if (loupeEnabled && !staticZoom) updatePointer(e.clientX, e.clientY);
        }}
        onMouseLeave={() => setPos((p) => ({ ...p, visible: false }))}
        onTouchMove={(e) => {
          if (loupeEnabled && !staticZoom && e.touches[0]) {
            updatePointer(e.touches[0].clientX, e.touches[0].clientY);
          }
        }}
        onTouchEnd={() => setPos((p) => ({ ...p, visible: false }))}
        className={`relative overflow-hidden shadow-[0_8px_22px_rgba(0,0,0,0.3)] ${
          loupeEnabled && !staticZoom ? "cursor-zoom-in" : ""
        }`}
      >
        <div>{renderLedgerContent(false, staticZoom)}</div>

        {/* Floating brass-rimmed magnifying glass */}
        {loupeEnabled && !staticZoom && pos.visible && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute z-20 overflow-hidden rounded-full border-[5px] border-[#8b6c2a] shadow-[0_10px_28px_rgba(0,0,0,0.55),inset_0_0_14px_rgba(255,244,210,0.55)] ring-2 ring-[#3c2a0d]"
            style={{
              width: LOUPE_SIZE,
              height: LOUPE_SIZE,
              left: pos.x - LOUPE_SIZE / 2,
              top: pos.y - LOUPE_SIZE / 2,
            }}
          >
            <div
              style={{
                width: pos.width,
                height: pos.height,
                transform: `translate(${LOUPE_SIZE / 2 - pos.x * ZOOM}px, ${
                  LOUPE_SIZE / 2 - pos.y * ZOOM
                }px) scale(${ZOOM})`,
                transformOrigin: "top left",
              }}
            >
              {renderLedgerContent(true)}
            </div>
            {/* Subtle glass lens glint */}
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background:
                  "radial-gradient(circle at 28% 24%, rgba(255,252,240,0.38) 0%, transparent 45%, rgba(43,33,24,0.16) 100%)",
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

/** Charred fireplace grate visual for EV-06 */
function BurnedScrapArtefact({ fragment }: { fragment: string }) {
  return (
    <div
      className="relative flex min-h-[210px] flex-col items-center justify-center overflow-hidden rounded-[2px] border-2 border-[#2a211b] px-6 py-8 shadow-[inset_0_0_48px_rgba(0,0,0,0.88)]"
      style={{
        background:
          "radial-gradient(circle at 50% 50%, #3a322d 0%, #241e1b 52%, #130f0d 100%)",
      }}
    >
      {/* Subtle scattered ash flecks */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 180"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
      >
        <circle cx="48" cy="36" r="2.2" fill="#8b837d" />
        <circle cx="92" cy="142" r="1.8" fill="#6f6761" />
        <circle cx="328" cy="44" r="2.5" fill="#7c746e" />
        <circle cx="352" cy="128" r="1.9" fill="#9a918a" />
        <circle cx="164" cy="24" r="1.4" fill="#a89f97" />
        <path
          d="M24 128 Q58 118 82 134 Q60 150 28 144 Z"
          fill="#4a433e"
          opacity="0.65"
        />
        <path
          d="M312 138 Q348 124 374 146 Q344 162 316 154 Z"
          fill="#3d3733"
          opacity="0.7"
        />
      </svg>

      {/* Surviving charred paper scrap */}
      <div className="charred-scrap relative max-w-md -rotate-1 px-9 py-8 text-center">
        <p className="font-hand text-2xl leading-snug text-[#23180f] sm:text-3xl">
          &ldquo;{fragment}&rdquo;
        </p>
      </div>

      <span className="font-typewriter mt-4 text-[10px] tracking-[0.2em] text-[#cbbca3]/75 uppercase">
        Recovered from Study Hearth Ash · Fragile
      </span>
    </div>
  );
}

interface EvidenceRoomTabProps {
  page4: PublicStoryContent["page4"];
  examinedItems: string[];
  pinnedCardIds: Set<string>;
  selectedEvidenceId: string | null;
  onSelectEvidence: (id: string | null) => void;
  onToggleExamined: (id: string) => void;
  onTogglePinEvidence: (item: EvidenceItem) => void;
}

export function EvidenceRoomTab({
  page4,
  examinedItems,
  pinnedCardIds,
  selectedEvidenceId,
  onSelectEvidence,
  onToggleExamined,
  onTogglePinEvidence,
}: EvidenceRoomTabProps) {
  const [filter, setFilter] = useState<"all" | "unexamined" | "examined" | "pinned">("all");
  const examinedSet = new Set(examinedItems);

  const selectedIndex = selectedEvidenceId
    ? page4.items.findIndex((it) => it.id === selectedEvidenceId)
    : -1;
  const selectedItem = selectedIndex >= 0 ? page4.items[selectedIndex] : null;

  const stepModal = useCallback(
    (delta: number) => {
      if (selectedIndex < 0) return;
      const next =
        (selectedIndex + delta + page4.items.length) % page4.items.length;
      onSelectEvidence(page4.items[next].id);
    },
    [selectedIndex, page4.items, onSelectEvidence]
  );

  useEffect(() => {
    if (!selectedItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onSelectEvidence(null);
      if (e.key === "ArrowLeft") stepModal(-1);
      if (e.key === "ArrowRight") stepModal(1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedItem, onSelectEvidence, stepModal]);

  const filteredItems = page4.items.filter((item) => {
    if (filter === "examined") return examinedSet.has(item.id);
    if (filter === "unexamined") return !examinedSet.has(item.id);
    if (filter === "pinned") return pinnedCardIds.has(`ev:${item.id}`);
    return true;
  });

  return (
    <section
      aria-labelledby="evidence-heading"
      className="animate-sheet-reveal space-y-6"
    >
      <header className="parchment-sheet paper-grain flex flex-wrap items-center justify-between gap-4 px-6 py-5">
        <div>
          <p className="font-typewriter text-[10px] tracking-[0.22em] text-[#7a1f1f] uppercase">
            Property Locker · Exhibits EV-01 to EV-15
          </p>
          <h2
            id="evidence-heading"
            className="font-heading mt-1 text-2xl text-[#2b2118] sm:text-3xl"
          >
            {page4.heading}
          </h2>
          <p className="font-body mt-1 text-sm italic text-[#544231]">
            Click any exhibit to lift it onto the desk for closer inspection.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter evidence exhibits">
          {(
            [
              { id: "all", label: `All (${page4.items.length})` },
              {
                id: "unexamined",
                label: `Unexamined (${page4.items.length - examinedItems.length})`,
              },
              { id: "examined", label: `Examined (${examinedItems.length})` },
              {
                id: "pinned",
                label: `Pinned (${page4.items.filter((i) => pinnedCardIds.has(`ev:${i.id}`)).length})`,
              },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`font-typewriter cursor-pointer rounded-[2px] border px-2.5 py-1 text-[11px] tracking-wider uppercase transition ${
                filter === f.id
                  ? "border-[#2b2118] bg-[#2f4a3a] text-[#f1e6cc]"
                  : "border-[#7b6138]/60 bg-[#eadbb6] text-[#2b2118] hover:bg-[#dfc999]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </header>

      {filteredItems.length === 0 ? (
        <div className="parchment-sheet px-6 py-10 text-center">
          <p className="font-body text-lg italic text-[#544231]">
            No exhibits currently sit in this tray.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item, idx) => {
            const isExamined = examinedSet.has(item.id);
            const isPinned = pinnedCardIds.has(`ev:${item.id}`);
            return (
              <article
                key={item.id}
                className={`aged-tan-sheet paper-grain group relative flex flex-col justify-between p-4 transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_28px_rgba(0,0,0,0.42)] ${CARD_TILTS[idx % CARD_TILTS.length]}`}
              >
                <div className="mb-3 flex items-start justify-between gap-2">
                  <EvidenceTag id={item.id} examined={isExamined} />
                  {item.special === "raking-light" && (
                    <span className="font-typewriter inline-flex items-center gap-1 rounded-[2px] border border-[#7a1f1f]/45 bg-[#f4e6c4] px-1.5 py-0.5 text-[9px] tracking-wider text-[#7a1f1f] uppercase">
                      <LampDesk className="h-3 w-3" aria-hidden="true" />
                      Lamp
                    </span>
                  )}
                  {item.special === "magnifier" && (
                    <span className="font-typewriter inline-flex items-center gap-1 rounded-[2px] border border-[#2f4a3a]/45 bg-[#f4e6c4] px-1.5 py-0.5 text-[9px] tracking-wider text-[#2f4a3a] uppercase">
                      <Search className="h-3 w-3" aria-hidden="true" />
                      Loupe
                    </span>
                  )}
                  {item.special === "charred" && (
                    <span className="font-typewriter inline-flex items-center gap-1 rounded-[2px] border border-[#5b3818]/55 bg-[#2a1d13] px-1.5 py-0.5 text-[9px] tracking-wider text-[#f1e6cc] uppercase">
                      <Flame className="h-3 w-3 text-[#d99345]" aria-hidden="true" />
                      Charred
                    </span>
                  )}
                </div>

                {/* Clickable lift-to-desk area */}
                <button
                  type="button"
                  onClick={() => onSelectEvidence(item.id)}
                  aria-label={`Lift ${item.id} — ${item.title} onto the desk for inspection`}
                  className="flex flex-1 cursor-pointer flex-col items-center text-left"
                >
                  <div className="mb-3 flex h-24 w-full items-center justify-center rounded-[2px] border border-[#8e7448]/45 bg-[#f4ead3]/75 px-3 shadow-inner transition group-hover:bg-[#f8f0dd]">
                    <ArtefactGlyph item={item} />
                  </div>
                  <div className="w-full">
                    <p className="font-typewriter text-[9.5px] tracking-[0.16em] text-[#544231] uppercase">
                      {item.tagLabel}
                    </p>
                    <h3 className="font-heading mt-0.5 text-lg leading-snug text-[#2b2118] group-hover:text-[#7a1f1f]">
                      {item.id} — {item.title}.
                    </h3>
                    <p className="font-body mt-1.5 line-clamp-3 text-sm leading-relaxed text-[#3d2f22]">
                      {item.text}
                    </p>
                  </div>
                </button>

                <footer className="mt-3.5 flex items-center justify-between gap-2 border-t border-[#8e7448]/45 pt-2.5">
                  <button
                    type="button"
                    onClick={() => onToggleExamined(item.id)}
                    aria-pressed={isExamined}
                    className={`font-typewriter inline-flex cursor-pointer items-center gap-1 rounded-[2px] border px-2 py-0.5 text-[10px] tracking-wider uppercase transition ${
                      isExamined
                        ? "border-[#2f4a3a] bg-[#2f4a3a] text-[#f1e6cc]"
                        : "border-[#6c531c]/60 bg-[#f2e6cb] text-[#2b2118] hover:bg-[#e4d2a8]"
                    }`}
                  >
                    <Check className="h-3 w-3" aria-hidden="true" />
                    {isExamined ? "Examined" : "Mark examined"}
                  </button>

                  <button
                    type="button"
                    onClick={() => onTogglePinEvidence(item)}
                    aria-pressed={isPinned}
                    className={`font-typewriter inline-flex cursor-pointer items-center gap-1 rounded-[2px] border px-2 py-0.5 text-[10px] tracking-wider uppercase transition ${
                      isPinned
                        ? "border-[#7a1f1f] bg-[#7a1f1f] text-[#f5ead0]"
                        : "border-[#6c531c]/60 bg-[#f2e6cb] text-[#2b2118] hover:bg-[#e4d2a8]"
                    }`}
                  >
                    <Pin className="h-3 w-3" aria-hidden="true" />
                    {isPinned ? "Pinned" : "Pin"}
                  </button>
                </footer>
              </article>
            );
          })}
        </div>
      )}

      {/* Lift-to-desk inspection modal */}
      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="evidence-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f0a06]/82 p-3 backdrop-blur-[2px] sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) onSelectEvidence(null);
          }}
        >
          <div className="parchment-sheet paper-grain relative max-h-[92vh] w-full max-w-3xl overflow-y-auto px-5 py-6 sm:px-9 sm:py-8">
            <PaperClipSvg className="absolute -top-2 left-6 hidden h-12 w-6 -rotate-6 sm:block" />

            <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-[#2b2118]/75 pb-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <EvidenceTag
                    id={selectedItem.id}
                    examined={examinedSet.has(selectedItem.id)}
                  />
                  <RubberStamp
                    text="EVIDENCE"
                    size="sm"
                    rotateClass="-rotate-3"
                  />
                </div>
                <h3
                  id="evidence-modal-title"
                  className="font-heading text-2xl text-[#2b2118] sm:text-3xl"
                >
                  {selectedItem.id} — {selectedItem.title}.
                </h3>
                <p className="font-typewriter text-[10px] tracking-[0.2em] text-[#544231] uppercase">
                  {selectedItem.tagLabel}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onSelectEvidence(null)}
                aria-label="Return exhibit to locker"
                className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-[#6c531c] bg-[#e5d4ae] px-2.5 py-1.5 font-typewriter text-xs text-[#2b2118] uppercase hover:bg-[#d8c18f]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                Return
              </button>
            </div>

            {/* Tactile artefact preview area */}
            <div className="my-6">
              {selectedItem.special === "raking-light" ? (
                <DutyBookArtefact />
              ) : selectedItem.special === "magnifier" ? (
                <PharmacyLedgerArtefact />
              ) : selectedItem.special === "charred" ? (
                <BurnedScrapArtefact
                  fragment={
                    selectedItem.fragment ||
                    "…not only the accounts. B. has been in my papers and I intend to…"
                  }
                />
              ) : selectedItem.artefactType === "bottle-label" ? (
                <div className="flex flex-col items-center gap-4 border border-[#7b6138]/60 bg-[#e8d9b5]/80 p-6 sm:flex-row sm:justify-center">
                  <ArtefactGlyph item={selectedItem} />
                  <div className="max-w-xs border-2 border-double border-[#2b2118] bg-[#f5edd9] px-5 py-3 text-center shadow-sm">
                    <p className="font-typewriter text-[11px] tracking-[0.18em] text-[#2b2118] uppercase">
                      DR E. VANE
                    </p>
                    <p className="font-heading mt-1 text-base tracking-wider text-[#7a1f1f] uppercase">
                      DIGITALIS TINCTURE
                    </p>
                    <p className="font-typewriter mt-1 border-t border-[#7b6138]/60 pt-1 text-[10px] tracking-widest text-[#2b2118] uppercase">
                      SIX DROPS NIGHTLY
                    </p>
                  </div>
                </div>
              ) : selectedItem.artefactType === "diary-log" ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="ledger-paper border border-[#6c531c] p-4 shadow-sm">
                    <p className="font-typewriter border-b border-[#2f4a3a]/60 pb-1 text-[10px] tracking-widest text-[#2f4a3a] uppercase">
                      Appointment Diary · 11 December
                    </p>
                    <p className="font-typewriter mt-3 text-xs leading-relaxed text-[#2b2118]">
                      1:30–4:00 PM: Dictation with Mr Cross in the study.
                    </p>
                    <p className="font-hand mt-2 text-base text-[#544231]">
                      Note: Reed delivered logs at c. 3 PM; saw both men.
                    </p>
                  </div>
                  <div className="ledger-paper border border-[#6c531c] p-4 shadow-sm">
                    <p className="font-typewriter border-b border-[#7a1f1f]/60 pb-1 text-[10px] tracking-widest text-[#7a1f1f] uppercase">
                      Stable-Yard Motor Log · 11 December
                    </p>
                    <p className="font-typewriter mt-3 text-xs leading-relaxed text-[#2b2118]">
                      OUT 2:10 PM — Village — &ldquo;Lady B., Women&apos;s
                      Institute parcels&rdquo;
                    </p>
                    <p className="font-typewriter mt-1.5 text-xs text-[#2b2118]">
                      IN 4:20 PM
                    </p>
                  </div>
                </div>
              ) : selectedItem.artefactType === "garden-ledger" ? (
                <div className="ledger-paper border border-[#2f4a3a]/70 p-4 shadow-sm">
                  <p className="font-typewriter border-b border-[#2f4a3a]/60 pb-1 text-[10px] tracking-widest text-[#2f4a3a] uppercase">
                    Head Gardener&apos;s Greenhouse Record · Restricted Bed
                  </p>
                  <div className="mt-2.5 flex flex-wrap justify-between gap-2 font-typewriter text-xs text-[#2b2118]">
                    <span>8 December — Aconitum (Monkshood)</span>
                    <span className="text-[#7a1f1f]">Stems cut · Recipient: —</span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center border border-[#7b6138]/55 bg-[#efe2c2]/80 py-6 shadow-inner">
                  <div className="scale-125">
                    <ArtefactGlyph item={selectedItem} />
                  </div>
                </div>
              )}
            </div>

            {/* Verbatim official evidence record text */}
            <div className="aged-tan-sheet border-l-4 border-[#7a1f1f] px-5 py-4">
              <p className="font-typewriter mb-1.5 text-[10px] tracking-[0.2em] text-[#7a1f1f] uppercase">
                Official Property Record (Verbatim)
              </p>
              <p className="font-body text-lg leading-relaxed text-[#2b2118]">
                <strong className="font-heading font-normal">
                  {selectedItem.id} — {selectedItem.title}.
                </strong>{" "}
                {selectedItem.text}
              </p>
            </div>

            {/* Action & navigation footer */}
            <footer className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#a8863a]/60 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleExamined(selectedItem.id)}
                  aria-pressed={examinedSet.has(selectedItem.id)}
                  className={`font-typewriter inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border px-3.5 py-2 text-xs tracking-wider uppercase transition ${
                    examinedSet.has(selectedItem.id)
                      ? "border-[#1f3327] bg-[#2f4a3a] text-[#f1e6cc]"
                      : "border-[#2f4a3a] bg-[#f4ead3] text-[#2f4a3a] hover:bg-[#2f4a3a] hover:text-[#f1e6cc]"
                  }`}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  {examinedSet.has(selectedItem.id)
                    ? "Marked Examined ✓"
                    : "Mark Examined"}
                </button>

                <button
                  type="button"
                  onClick={() => onTogglePinEvidence(selectedItem)}
                  aria-pressed={pinnedCardIds.has(`ev:${selectedItem.id}`)}
                  className={`font-typewriter inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border px-3.5 py-2 text-xs tracking-wider uppercase transition ${
                    pinnedCardIds.has(`ev:${selectedItem.id}`)
                      ? "border-[#4b1010] bg-[#7a1f1f] text-[#f5ead0]"
                      : "border-[#7a1f1f] bg-[#f4ead3] text-[#7a1f1f] hover:bg-[#7a1f1f] hover:text-[#f5ead0]"
                  }`}
                >
                  <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                  {pinnedCardIds.has(`ev:${selectedItem.id}`)
                    ? "Pinned on Board"
                    : "Pin to Board"}
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => stepModal(-1)}
                  aria-label="Previous exhibit"
                  className="font-typewriter inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-[#6c531c] bg-[#e7d7b3] px-2.5 py-1.5 text-xs text-[#2b2118] uppercase hover:bg-[#dac391]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Prev
                </button>
                <span className="font-typewriter text-xs text-[#544231]">
                  {selectedIndex + 1} / {page4.items.length}
                </span>
                <button
                  type="button"
                  onClick={() => stepModal(1)}
                  aria-label="Next exhibit"
                  className="font-typewriter inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-[#6c531c] bg-[#e7d7b3] px-2.5 py-1.5 text-xs text-[#2b2118] uppercase hover:bg-[#dac391]"
                >
                  Next
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </footer>
          </div>
        </div>
      )}
    </section>
  );
}
