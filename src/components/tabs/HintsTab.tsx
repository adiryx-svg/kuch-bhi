"use client";

import React, { useState } from "react";
import { Lock, MailOpen, AlertCircle } from "lucide-react";
import type {
  HintsOpenedMap,
  PublicStoryContent,
  RevealedHintsMap,
  SuspectId,
} from "@/lib/types";
import { WaxSealSvg } from "../VintageOrnaments";

interface HintsTabProps {
  page7: PublicStoryContent["page7"];
  hintsOpened: HintsOpenedMap;
  revealedHints: RevealedHintsMap;
  hintsUsedCount: number;
  onRequestHint: (
    suspectId: SuspectId,
    tier: 1 | 2 | 3
  ) => Promise<{ ok: boolean; error?: string }>;
}

const TIER_LABELS: { tier: 1 | 2 | 3; numeral: string; subtitle: string }[] = [
  { tier: 1, numeral: "I", subtitle: "First nudge" },
  { tier: 2, numeral: "II", subtitle: "Closer look" },
  { tier: 3, numeral: "III", subtitle: "Direct pointer" },
];

export function HintsTab({
  page7,
  hintsOpened,
  revealedHints,
  hintsUsedCount,
  onRequestHint,
}: HintsTabProps) {
  const [confirmedOnce, setConfirmedOnce] = useState(hintsUsedCount > 0);
  const [pendingTarget, setPendingTarget] = useState<{
    suspectId: SuspectId;
    suspectName: string;
    tier: 1 | 2 | 3;
  } | null>(null);
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const openEnvelope = async (suspectId: SuspectId, tier: 1 | 2 | 3) => {
    const key = `${suspectId}:${tier}`;
    setLoadingKey(key);
    setErrorMsg(null);
    const res = await onRequestHint(suspectId, tier);
    setLoadingKey(null);
    if (!res.ok) {
      setErrorMsg(
        res.error || "The Inspector's envelope could not be unsealed right now."
      );
    }
  };

  const handleEnvelopeClick = (
    suspectId: SuspectId,
    suspectName: string,
    tier: 1 | 2 | 3
  ) => {
    if (!confirmedOnce) {
      setPendingTarget({ suspectId, suspectName, tier });
      return;
    }
    void openEnvelope(suspectId, tier);
  };

  const handleConfirmFirstHint = () => {
    if (!pendingTarget) return;
    const target = pendingTarget;
    setConfirmedOnce(true);
    setPendingTarget(null);
    void openEnvelope(target.suspectId, target.tier);
  };

  return (
    <section
      aria-labelledby="hints-heading"
      className="animate-sheet-reveal space-y-6"
    >
      <header className="parchment-sheet paper-grain flex flex-wrap items-center justify-between gap-4 px-6 py-5">
        <div>
          <p className="font-typewriter text-[10px] tracking-[0.22em] text-[#7a1f1f] uppercase">
            Sealed Correspondence · Optional Guidance
          </p>
          <h2
            id="hints-heading"
            className="font-heading mt-1 text-2xl text-[#2b2118] sm:text-3xl"
          >
            {page7.heading}
          </h2>
          <p className="font-body mt-1 text-base italic text-[#544231]">
            Optional envelopes sealed by the Inspector. Each suspect holds three
            dispatches that must be unsealed in order; the tally is recorded
            quietly at the close of the case.
          </p>
        </div>

        <div className="border border-[#6c531c] bg-[#e9d9b4] px-4 py-2 text-center shadow-sm">
          <span className="font-typewriter block text-[9.5px] tracking-[0.18em] text-[#544231] uppercase">
            Hints Consulted
          </span>
          <span className="font-heading text-2xl text-[#7a1f1f]">
            {hintsUsedCount} <span className="text-sm text-[#544231]">/ 21</span>
          </span>
        </div>
      </header>

      {errorMsg && (
        <div
          role="alert"
          className="aged-tan-sheet flex items-center gap-2.5 border-l-4 border-[#7a1f1f] px-4 py-3 text-sm text-[#7a1f1f]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="font-typewriter text-xs">{errorMsg}</span>
        </div>
      )}

      <div className="space-y-5">
        {page7.suspectOrder.map((suspect) => {
          const openedTiers = hintsOpened[suspect.id] ?? [];
          const texts = revealedHints[suspect.id] ?? {};

          return (
            <article
              key={suspect.id}
              className="parchment-sheet paper-grain p-5 sm:p-6"
            >
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#a8863a]/60 pb-2">
                <h3 className="font-heading text-xl text-[#2b2118]">
                  <span className="font-typewriter mr-2 text-xs text-[#7a1f1f]">
                    {suspect.number}
                  </span>
                  {suspect.displayName}.{" "}
                  <span className="font-body text-base italic text-[#544231]">
                    ({suspect.role})
                  </span>
                </h3>
                <span className="font-typewriter text-[10px] tracking-widest text-[#544231] uppercase">
                  {openedTiers.length} of 3 unsealed
                </span>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {TIER_LABELS.map(({ tier, numeral, subtitle }) => {
                  const isOpened = openedTiers.includes(tier);
                  const isUnlocked =
                    tier === 1 || openedTiers.includes(tier - 1);
                  const isLoading = loadingKey === `${suspect.id}:${tier}`;
                  const hintText = texts[String(tier)];

                  if (isOpened && hintText) {
                    return (
                      <div
                        key={tier}
                        className="relative flex flex-col justify-between rounded-[2px] border border-[#6c531c]/70 bg-[#fbf4e2] p-4 shadow-inner"
                      >
                        {/* Open envelope flap accent */}
                        <div
                          aria-hidden="true"
                          className="absolute inset-x-0 top-0 h-2 bg-gradient-to-b from-[#d9c496] to-transparent"
                        />
                        <div>
                          <div className="mb-2 flex items-center justify-between gap-2 text-[#2f4a3a]">
                            <span className="font-typewriter inline-flex items-center gap-1.5 text-[10px] tracking-widest uppercase">
                              <MailOpen className="h-3.5 w-3.5" aria-hidden="true" />
                              Hint ({tier}) · {subtitle}
                            </span>
                            <span className="font-typewriter text-[9px] uppercase">
                              Unsealed
                            </span>
                          </div>
                          <p className="font-body text-[16px] leading-relaxed text-[#2b2118]">
                            ({tier}) {hintText}
                          </p>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <button
                      key={tier}
                      type="button"
                      disabled={!isUnlocked || isLoading}
                      onClick={() =>
                        handleEnvelopeClick(
                          suspect.id,
                          suspect.displayName,
                          tier
                        )
                      }
                      aria-label={
                        isUnlocked
                          ? `Consult the Inspector's envelope ${numeral} for ${suspect.displayName}`
                          : `Envelope ${numeral} for ${suspect.displayName} is locked until envelope ${tier - 1} is unsealed`
                      }
                      className={`group relative flex min-h-[126px] flex-col items-center justify-center overflow-hidden rounded-[2px] border-2 px-4 py-4 text-center transition ${
                        isUnlocked
                          ? "aged-tan-sheet cursor-pointer border-[#7b6138] hover:-translate-y-0.5 hover:border-[#7a1f1f] hover:shadow-[0_8px_18px_rgba(0,0,0,0.28)]"
                          : "cursor-not-allowed border-dashed border-[#8e7448]/55 bg-[#d9c9a6]/55 opacity-65"
                      }`}
                    >
                      {/* Triangular sealed envelope flap */}
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 200 60"
                        preserveAspectRatio="none"
                        className="pointer-events-none absolute inset-x-0 top-0 h-11 w-full"
                      >
                        <polygon
                          points="0,0 200,0 100,56"
                          fill={isUnlocked ? "#cfb98a" : "#c5b38c"}
                          stroke="#7b6138"
                          strokeWidth="1.5"
                          opacity="0.78"
                        />
                      </svg>

                      <div className="relative z-10 mt-3 flex flex-col items-center">
                        {isUnlocked ? (
                          <WaxSealSvg
                            label={numeral}
                            size={40}
                            className="transition-transform group-hover:scale-110"
                          />
                        ) : (
                          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#7b6138] bg-[#e2d2ae] text-[#544231]">
                            <Lock className="h-4 w-4" aria-hidden="true" />
                          </span>
                        )}

                        <span className="font-typewriter mt-2 text-[10px] tracking-[0.14em] text-[#2b2118] uppercase">
                          {isLoading
                            ? "Breaking wax seal…"
                            : isUnlocked
                              ? "Consult the Inspector's envelope"
                              : `Unseal envelope ${tier - 1} first`}
                        </span>
                        <span className="font-body text-xs italic text-[#544231]">
                          Tier {numeral} — {subtitle}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </article>
          );
        })}
      </div>

      {/* One-time confirmation modal */}
      {pendingTarget && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="hint-confirm-title"
          aria-describedby="hint-confirm-desc"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f0a06]/80 p-4 backdrop-blur-[2px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPendingTarget(null);
          }}
        >
          <div className="parchment-sheet paper-grain max-w-md border-2 border-[#7a1f1f]/70 p-6 text-center shadow-2xl">
            <div className="mb-3 flex justify-center">
              <WaxSealSvg label="I" size={54} />
            </div>
            <h3
              id="hint-confirm-title"
              className="font-heading text-2xl text-[#2b2118]"
            >
              Unseal the Inspector&apos;s Envelope?
            </h3>
            <p
              id="hint-confirm-desc"
              className="font-body mt-2 text-lg text-[#3d2f22]"
            >
              Opening this will reveal a hint. Proceed?
            </p>
            <p className="font-typewriter mt-2 text-[10px] tracking-widest text-[#544231] uppercase">
              {pendingTarget.suspectName} · Envelope {pendingTarget.tier}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={handleConfirmFirstHint}
                className="font-typewriter cursor-pointer rounded-[2px] border border-[#3f0c0c] bg-[#7a1f1f] px-4 py-2 text-xs tracking-wider text-[#f5ead0] uppercase shadow hover:bg-[#5e1515]"
              >
                Break wax seal
              </button>
              <button
                type="button"
                onClick={() => setPendingTarget(null)}
                className="font-typewriter cursor-pointer rounded-[2px] border border-[#6c531c] bg-[#e8d8b3] px-4 py-2 text-xs tracking-wider text-[#2b2118] uppercase hover:bg-[#dac391]"
              >
                Leave sealed
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
