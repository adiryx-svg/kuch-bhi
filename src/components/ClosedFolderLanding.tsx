"use client";

import React, { useState } from "react";
import { Lock, ArrowRight } from "lucide-react";
import {
  BrassClaspSvg,
  PaperClipSvg,
  RubberStamp,
  WaxSealSvg,
} from "./VintageOrnaments";

interface ClosedFolderLandingProps {
  accessRequired: boolean;
  accessGranted: boolean;
  solved: boolean;
  onUnlockAccess: (code: string) => Promise<{ ok: boolean; error?: string }>;
  onOpenFolder: () => void;
}

export function ClosedFolderLanding({
  accessRequired,
  accessGranted,
  solved,
  onUnlockAccess,
  onOpenFolder,
}: ClosedFolderLandingProps) {
  const [opening, setOpening] = useState(false);
  const [code, setCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleOpen = () => {
    if (accessRequired && !accessGranted) return;
    if (opening) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      onOpenFolder();
      return;
    }

    setOpening(true);
    setTimeout(() => {
      onOpenFolder();
    }, 520);
  };

  const handleAccessSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || submitting) return;
    setSubmitting(true);
    setErrorMsg(null);
    const result = await onUnlockAccess(code.trim());
    setSubmitting(false);
    if (!result.ok) {
      setErrorMsg(
        result.error ||
          "That code does not match the Ashcombe Records Office register."
      );
    } else {
      setCode("");
    }
  };

  return (
    <main className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-4 py-10 sm:px-8">
      {/* Soft warm candle-glow ambience behind folder */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-1/2 h-[540px] w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-45 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(226,174,90,0.28) 0%, rgba(122,31,31,0.08) 55%, transparent 75%)",
        }}
      />

      {/* Subtle brass nameplate above desk */}
      <p className="font-typewriter mb-5 text-center text-[11px] tracking-[0.26em] text-[#d8be86]/80 uppercase">
        Ashcombe Police Records Office · Northumberland · December 1928
      </p>

      {/* Stacked backing papers slightly peeking beneath closed folder */}
      <div className="relative w-full max-w-[660px]">
        <div
          aria-hidden="true"
          className="tilt-pos-md absolute inset-x-3 -top-1.5 bottom-1.5 rounded-r-md border border-[#927a4d]/50 bg-[#e9d9b4] shadow-lg"
        />
        <div
          aria-hidden="true"
          className="tilt-neg-sm absolute inset-x-1 top-1 -bottom-1.5 rounded-r-md border border-[#7c653d]/55 bg-[#d9c496] shadow-xl"
        />

        {/* Sticking-out right-edge divider tab hints */}
        <div
          aria-hidden="true"
          className="absolute top-12 -right-3 hidden h-12 w-4 rounded-r border border-l-0 border-[#6c531c]/70 bg-[#e6d5ad] shadow-md sm:block"
        />
        <div
          aria-hidden="true"
          className="absolute top-28 -right-3 hidden h-12 w-4 rounded-r border border-l-0 border-[#6c531c]/70 bg-[#d5c092] shadow-md sm:block"
        />
        <div
          aria-hidden="true"
          className="absolute top-44 -right-3 hidden h-12 w-4 rounded-r border border-l-0 border-[#6c531c]/70 bg-[#e6d5ad] shadow-md sm:block"
        />
        <div
          aria-hidden="true"
          className="absolute top-60 -right-3 hidden h-12 w-4 rounded-r border border-l-0 border-[#6c531c]/70 bg-[#7a1f1f]/80 shadow-md sm:block"
        />

        {/* Main closed manila case folder */}
        <div
          className={`manila-folder paper-grain folder-cover relative flex min-h-[470px] w-full overflow-hidden rounded-l-sm rounded-r-xl sm:min-h-[520px] ${
            opening ? "folder-opening" : ""
          }`}
        >
          {/* Bottle-green buckram cloth spine with brass rivets */}
          <div
            aria-hidden="true"
            className="relative flex w-10 shrink-0 flex-col items-center justify-between border-r-2 border-[#a8863a]/70 bg-gradient-to-r from-[#1d3025] via-[#2f4a3a] to-[#23382c] py-8 shadow-[inset_-4px_0_10px_rgba(0,0,0,0.4)] sm:w-14"
          >
            <span className="h-3.5 w-3.5 rounded-full border border-[#3f2c0d] bg-gradient-to-br from-[#e2c67e] to-[#7c5d20] shadow" />
            <span className="font-typewriter -rotate-90 text-[10px] tracking-[0.28em] whitespace-nowrap text-[#e5cfa0]/85 uppercase">
              CASE NO. AH-1928-017
            </span>
            <span className="h-3.5 w-3.5 rounded-full border border-[#3f2c0d] bg-gradient-to-br from-[#e2c67e] to-[#7c5d20] shadow" />
          </div>

          {/* Faint teacup ring & foxing on cover */}
          <div
            aria-hidden="true"
            className="coffee-ring -bottom-8 left-16 h-36 w-36 opacity-75"
          />
          <div
            aria-hidden="true"
            className="foxing-spots pointer-events-none absolute inset-0 opacity-80"
          />

          {/* Folder face contents */}
          <div className="relative flex flex-1 flex-col justify-between p-6 sm:p-10">
            {/* Top-right stamps & case tab */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="border border-[#6c531c]/60 bg-[#efe3c6]/85 px-3 py-1.5 shadow-sm">
                <p className="font-typewriter text-[10px] tracking-[0.18em] text-[#544231] uppercase">
                  County Constabulary
                </p>
                <p className="font-typewriter text-xs tracking-wider text-[#2b2118]">
                  FILE: AH-1928-017
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <RubberStamp
                  text={solved ? "CASE CLOSED" : "CLOSED-CIRCLE HOMICIDE"}
                  tone={solved ? "green" : "oxblood"}
                  rotateClass="rotate-3"
                  size="sm"
                />
                <span className="font-typewriter text-[10px] tracking-widest text-[#544231] uppercase">
                  14 December 1928
                </span>
              </div>
            </div>

            {/* Embossed glued parchment label in centre */}
            <div className="parchment-sheet relative my-6 border-2 border-[#7b6138]/75 px-5 py-6 text-center shadow-[0_4px_14px_rgba(24,14,6,0.22)] sm:px-8 sm:py-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-1.5 border border-[#a8863a]/65"
              />
              <p className="font-typewriter mb-2 text-[11px] tracking-[0.22em] text-[#7a1f1f] uppercase">
                Confidential Dossier
              </p>
              <h1 className="font-heading text-3xl leading-tight tracking-wide text-[#2b2118] sm:text-5xl">
                The Blackthorn Affair
              </h1>
              <p className="font-body mt-2 text-base italic text-[#4a3929] sm:text-lg">
                A Murder at Ashcombe Hall — Revised Edition
              </p>
              <div
                aria-hidden="true"
                className="my-3 text-xs tracking-[0.3em] text-[#7a1f1f]/75"
              >
                ✦ ❦ ⁂
              </div>
              <p className="font-hand text-xl text-[#2b2118] sm:text-2xl">
                For the desk of Detective Missi
              </p>
            </div>

            {/* Optional clipped Access Code slip OR Open Folder action */}
            {accessRequired && !accessGranted ? (
              <div className="aged-tan-sheet tilt-neg-sm relative mx-auto w-full max-w-md border border-[#7a1f1f]/45 p-5 shadow-md">
                <PaperClipSvg className="absolute -top-5 right-5 h-12 w-6 rotate-6" />
                <div className="mb-2 flex items-center gap-2 text-[#7a1f1f]">
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <h2 className="font-typewriter text-xs tracking-[0.16em] uppercase">
                    Desk Clearance Slip Required
                  </h2>
                </div>
                <p className="font-body mb-3 text-sm text-[#3d2f22]">
                  This dossier is held under seal. Enter the clearance code
                  issued by the Ashcombe Police Records Office to unfasten the
                  clasp.
                </p>
                <form onSubmit={handleAccessSubmit} className="space-y-3">
                  <label htmlFor="access-code-input" className="sr-only">
                    Records Office Clearance Code
                  </label>
                  <input
                    id="access-code-input"
                    type="password"
                    autoComplete="off"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Enter clearance code…"
                    className="font-typewriter w-full rounded-[2px] border border-[#6c531c] bg-[#f7efdc] px-3 py-2 text-sm text-[#2b2118] placeholder:text-[#786550]"
                  />
                  {errorMsg && (
                    <p
                      role="alert"
                      className="font-body text-sm font-medium text-[#7a1f1f]"
                    >
                      {errorMsg}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={submitting || !code.trim()}
                    className="font-typewriter inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-[2px] border border-[#3d0d0d] bg-[#7a1f1f] px-4 py-2.5 text-xs tracking-[0.16em] text-[#f5ead0] uppercase shadow transition hover:bg-[#611717] disabled:cursor-not-allowed disabled:opacity-55"
                  >
                    {submitting ? "Verifying register…" : "Present clearance code"}
                  </button>
                </form>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                <div className="flex items-center gap-3">
                  <WaxSealSvg
                    label="AH"
                    size={52}
                    ariaLabel="Ashcombe Hall red wax seal"
                  />
                  <div className="text-left">
                    <p className="font-typewriter text-[11px] tracking-wider text-[#2b2118] uppercase">
                      Seven Persons of Interest
                    </p>
                    <p className="font-body text-sm italic text-[#544231]">
                      Fifteen exhibits · England, December 1928
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleOpen}
                  disabled={opening}
                  aria-label="Unfasten brass clasp and open The Blackthorn Affair case folder"
                  className="group relative inline-flex cursor-pointer items-center gap-3 rounded-sm border-2 border-[#594112] bg-gradient-to-b from-[#33503f] to-[#23382c] px-5 py-3 text-[#f4e9cf] shadow-[0_4px_12px_rgba(0,0,0,0.4)] transition hover:from-[#3d5f4b] hover:to-[#284133] active:translate-y-0.5"
                >
                  <span className="font-typewriter text-xs tracking-[0.16em] uppercase">
                    {opening ? "Unfastening…" : "Open Case File"}
                  </span>
                  <ArrowRight
                    className="h-4 w-4 text-[#dfc17a] transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
              </div>
            )}

            {/* Right-edge brass clasp sitting over the edge */}
            <button
              type="button"
              onClick={handleOpen}
              disabled={accessRequired && !accessGranted}
              aria-label="Brass folder clasp"
              className="absolute top-1/2 -right-5 hidden -translate-y-1/2 cursor-pointer rounded-full transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-70 sm:block"
              title={
                accessRequired && !accessGranted
                  ? "Enter clearance code to unfasten"
                  : "Click to unfasten the folder clasp"
              }
            >
              <BrassClaspSvg open={opening} className="h-20 w-24" />
            </button>
          </div>
        </div>
      </div>

      <p className="font-body mt-6 text-center text-sm italic text-[#d9c497]/75">
        {accessRequired && !accessGranted
          ? "Single-player dossier · Held at Ashcombe Police Records Office"
          : "Click the folder clasp or press “Open Case File” to examine the briefing."}
      </p>
    </main>
  );
}
