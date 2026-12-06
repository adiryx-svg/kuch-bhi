"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  RotateCw,
  ScrollText,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import type {
  AccusationAttempt,
  FinalPayload,
  PublicStoryContent,
  QuestionId,
} from "@/lib/types";
import { playStampThump } from "@/lib/sound";
import {
  EvidenceTag,
  OrnamentalDivider,
  PaperClipSvg,
  RubberStamp,
  WaxSealSvg,
} from "../VintageOrnaments";

interface AccusationTabProps {
  form: PublicStoryContent["accusationForm"];
  evidenceItems: PublicStoryContent["page4"]["items"];
  examinedItems: string[];
  attempts: AccusationAttempt[];
  solved: boolean;
  onSubmitAccusation: (
    answers: Record<QuestionId, string>,
    evidence: string[]
  ) => Promise<{
    ok: boolean;
    allCorrect?: boolean;
    message?: string;
    error?: string;
    retryAfterSeconds?: number;
  }>;
  onGoToCaseClosed: () => void;
}

const EMPTY_ANSWERS: Record<QuestionId, string> = {
  who: "",
  weapon: "",
  motive: "",
  lockedRoom: "",
  poisonLink: "",
  stoppedWatch: "",
  julianInnocent: "",
};

export function AccusationTab({
  form,
  evidenceItems,
  examinedItems,
  attempts,
  solved,
  onSubmitAccusation,
  onGoToCaseClosed,
}: AccusationTabProps) {
  const latestAttempt = attempts.length > 0 ? attempts[attempts.length - 1] : null;
  const examinedSet = new Set(examinedItems);

  const [answers, setAnswers] = useState<Record<QuestionId, string>>(
    latestAttempt?.answers ? { ...latestAttempt.answers } : { ...EMPTY_ANSWERS }
  );
  const [selectedEvidence, setSelectedEvidence] = useState<string[]>(
    latestAttempt?.evidence ? [...latestAttempt.evidence] : []
  );
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [showHistory, setShowHistory] = useState(false);
  const feedbackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setInterval(() => {
      setCooldown((c) => Math.max(0, c - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [cooldown]);

  const toggleEvidence = (id: string) => {
    setSelectedEvidence((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].sort()
    );
  };

  const allAnswered = form.questions.every((q) => Boolean(answers[q.id]));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allAnswered) {
      setErrorMsg(
        "Every one of the seven questions must carry a selected answer before the Inspector will read your statement."
      );
      return;
    }
    if (cooldown > 0 || submitting) return;

    setSubmitting(true);
    setErrorMsg(null);
    const res = await onSubmitAccusation(answers, selectedEvidence);
    setSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.error || "The Records Office could not review your statement.");
      if (res.retryAfterSeconds && res.retryAfterSeconds > 0) {
        setCooldown(res.retryAfterSeconds);
      }
      return;
    }

    if (res.allCorrect) {
      onGoToCaseClosed();
    } else {
      setTimeout(() => {
        feedbackRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 60);
    }
  };

  return (
    <article
      aria-labelledby="accusation-heading"
      className="animate-sheet-reveal parchment-sheet paper-grain relative mx-auto max-w-4xl px-6 py-8 sm:px-11 sm:py-10"
    >
      <div
        aria-hidden="true"
        className="foxing-spots pointer-events-none absolute inset-0 opacity-70"
      />
      <PaperClipSvg className="absolute -top-3 right-12 h-14 w-7 rotate-12" />

      <header className="border-y-2 border-[#2b2118] py-5 text-center">
        <p className="font-typewriter text-[10px] tracking-[0.24em] text-[#7a1f1f] uppercase">
          {form.subtitle}
        </p>
        <h2
          id="accusation-heading"
          className="font-heading mt-1.5 text-2xl text-[#2b2118] sm:text-3xl"
        >
          {form.title}
        </h2>
        <p className="font-body mx-auto mt-2 max-w-2xl text-base italic text-[#4a3929]">
          Answer all seven lines of inquiry and bind the decisive evidence tags
          to your filing. The Inspector grades strictly on proof — partial ticks
          indicate sound reasoning without disclosing the truth where your
          deduction falters.
        </p>

        {solved && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <RubberStamp text="FINDINGS ACCEPTED" tone="green" rotateClass="-rotate-2" />
            <button
              type="button"
              onClick={onGoToCaseClosed}
              className="font-typewriter cursor-pointer rounded-[2px] border border-[#1f3327] bg-[#2f4a3a] px-4 py-1.5 text-xs tracking-wider text-[#f1e6cc] uppercase hover:bg-[#23382c]"
            >
              Open Case Closed Folio →
            </button>
          </div>
        )}
      </header>

      {/* Latest Inspector Response Dispatch */}
      {latestAttempt && (
        <div
          ref={feedbackRef}
          role="status"
          aria-live="polite"
          className={`mt-6 border-2 px-5 py-4 shadow-sm ${
            latestAttempt.allCorrect
              ? "border-[#2f4a3a] bg-[#e6ecdc]"
              : "border-[#7a1f1f]/80 bg-[#f6e4dc]"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-typewriter text-xs tracking-[0.16em] text-[#2b2118] uppercase">
              Records Office Reply · Filing #{latestAttempt.attemptNumber}
            </p>
            <span
              className={`font-typewriter rounded-[2px] border px-2 py-0.5 text-[11px] uppercase ${
                latestAttempt.allCorrect
                  ? "border-[#2f4a3a] text-[#2f4a3a]"
                  : "border-[#7a1f1f] text-[#7a1f1f]"
              }`}
            >
              {latestAttempt.correctCount} / {latestAttempt.totalQuestions} questions sound ·{" "}
              {latestAttempt.evidenceOk ? "Exhibits accepted" : "Exhibits incomplete"}
            </span>
          </div>
          <p className="font-body mt-2 text-lg leading-relaxed text-[#2b2118]">
            {latestAttempt.message}
          </p>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="mt-5 border-l-4 border-[#7a1f1f] bg-[#f4ddd5] px-4 py-3 font-typewriter text-xs leading-relaxed text-[#5c1414]"
        >
          {errorMsg}
          {cooldown > 0 && (
            <span className="ml-2 font-bold">({cooldown}s remaining)</span>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-7">
        {/* Seven structured questions */}
        {form.questions.map((q) => {
          const prevResult = latestAttempt?.results?.[q.id];
          const wasEvaluated =
            latestAttempt !== null &&
            latestAttempt.answers[q.id] === answers[q.id] &&
            typeof prevResult === "boolean";

          return (
            <fieldset
              key={q.id}
              className={`aged-tan-sheet relative border p-4 sm:p-6 ${
                wasEvaluated
                  ? prevResult
                    ? "border-[#2f4a3a]"
                    : "border-[#7a1f1f]"
                  : "border-[#7b6138]/60"
              }`}
            >
              <legend className="sr-only">
                Question {q.number}: {q.prompt}
              </legend>

              <div className="mb-3.5 flex flex-wrap items-start justify-between gap-3 border-b border-[#8e7448]/50 pb-2.5">
                <h3 className="font-heading text-xl text-[#2b2118]">
                  <span className="font-typewriter mr-2 text-sm text-[#7a1f1f]">
                    Q{q.number}.
                  </span>
                  {q.prompt}
                </h3>

                {typeof prevResult === "boolean" && (
                  <span
                    className={`font-typewriter inline-flex shrink-0 items-center gap-1 rounded-[2px] border px-2 py-0.5 text-[10px] tracking-wider uppercase ${
                      prevResult
                        ? "border-[#2f4a3a] bg-[#e3ebda] text-[#2f4a3a]"
                        : "border-[#7a1f1f] bg-[#f5dfda] text-[#7a1f1f]"
                    }`}
                    title={
                      prevResult
                        ? "Inspector marked your previous answer sound"
                        : "Inspector rejected your previous answer"
                    }
                  >
                    {prevResult ? (
                      <>
                        <Check className="h-3 w-3" aria-hidden="true" /> Sound
                      </>
                    ) : (
                      <>
                        <X className="h-3 w-3" aria-hidden="true" /> Unproven
                      </>
                    )}
                  </span>
                )}
              </div>

              <div className="space-y-2.5" role="radiogroup" aria-label={q.prompt}>
                {q.options.map((opt) => {
                  const checked = answers[q.id] === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-[2px] border px-3.5 py-2.5 transition ${
                        checked
                          ? "border-[#2b2118] bg-[#faf3e2] shadow-sm ring-1 ring-[#a8863a]"
                          : "border-[#8e7448]/40 bg-[#f2e6cb]/70 hover:bg-[#f7eed9]"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`accuse-${q.id}`}
                        value={opt.id}
                        checked={checked}
                        onChange={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                        }
                        className="mt-1 h-4 w-4 shrink-0 accent-[#7a1f1f]"
                      />
                      <span className="font-body text-base leading-snug text-[#2b2118]">
                        {opt.label}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          );
        })}

        <OrnamentalDivider glyph="✦  ❦  ⁂" />

        {/* Supporting evidence tag selector */}
        <fieldset className="aged-tan-sheet border border-[#7b6138]/75 p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-[#8e7448]/50 pb-3">
            <div>
              <legend className="font-heading text-xl text-[#2b2118]">
                Supporting Exhibits Bundle (EV-01 to EV-15)
              </legend>
              <p className="font-body mt-1 text-sm italic text-[#4a3929]">
                Bind the decisive evidence tags that substantiate your answers.
                Do not attach the entire locker blindly — select only the
                exhibits your case rests upon.
              </p>
            </div>
            <div className="text-right">
              <span className="font-typewriter inline-block border border-[#6c531c] bg-[#f4ead3] px-2.5 py-1 text-xs text-[#2b2118]">
                Selected: {selectedEvidence.length} / {evidenceItems.length}
              </span>
              {latestAttempt && (
                <span
                  className={`font-typewriter mt-1 block text-[10px] uppercase ${
                    latestAttempt.evidenceOk ? "text-[#2f4a3a]" : "text-[#7a1f1f]"
                  }`}
                >
                  {latestAttempt.evidenceOk ? "✓ Last bundle accepted" : "✗ Last bundle lacking"}
                </span>
              )}
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {evidenceItems.map((item) => {
              const checked = selectedEvidence.includes(item.id);
              const isExamined = examinedSet.has(item.id);
              return (
                <label
                  key={item.id}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-[2px] border px-3 py-2 transition ${
                    checked
                      ? "border-[#7a1f1f] bg-[#fbf4e2] shadow-sm ring-1 ring-[#7a1f1f]/40"
                      : "border-[#8e7448]/45 bg-[#f1e5c8]/65 hover:bg-[#f7edd6]"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleEvidence(item.id)}
                    className="h-4 w-4 shrink-0 accent-[#7a1f1f]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <EvidenceTag id={item.id} examined={isExamined} />
                    </div>
                    <p className="font-body mt-1 truncate text-sm text-[#2b2118]">
                      {item.title}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Wax-seal Submit Action */}
        <div className="flex flex-col items-center justify-center gap-3 pt-2 text-center">
          <button
            type="submit"
            disabled={submitting || cooldown > 0}
            className="group inline-flex cursor-pointer items-center gap-4 rounded-sm border-2 border-[#3e0b0b] bg-gradient-to-b from-[#8b2525] to-[#631717] px-7 py-3.5 text-[#f7ecd2] shadow-[0_8px_22px_rgba(48,10,10,0.45)] transition hover:from-[#9c2b2b] hover:to-[#6e1a1a] active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <WaxSealSvg
              label="FILE"
              size={44}
              className="transition-transform group-hover:rotate-6"
            />
            <span className="text-left">
              <span className="font-typewriter block text-sm tracking-[0.18em] uppercase">
                {submitting
                  ? "Submitting to Records Office…"
                  : cooldown > 0
                    ? `Clerk resting (${cooldown}s)`
                    : "File findings"}
              </span>
              <span className="font-body block text-xs italic text-[#f1d7c4]">
                Seal &amp; lodge before the Inspector
              </span>
            </span>
          </button>
          <p className="font-typewriter text-[10px] tracking-widest text-[#544231] uppercase">
            Unlimited filings permitted (subject to clerk pacing)
          </p>
        </div>
      </form>

      {/* Previous attempts log */}
      {attempts.length > 0 && (
        <section className="mt-9 border-t border-[#a8863a]/60 pt-5">
          <button
            type="button"
            aria-expanded={showHistory}
            onClick={() => setShowHistory((v) => !v)}
            className="font-typewriter inline-flex cursor-pointer items-center gap-2 text-xs tracking-widest text-[#544231] uppercase hover:text-[#2b2118]"
          >
            <ScrollText className="h-4 w-4" aria-hidden="true" />
            Prior Filings Register ({attempts.length})
            {showHistory ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          {showHistory && (
            <ul className="mt-3 space-y-2.5">
              {[...attempts].reverse().map((att) => (
                <li
                  key={att.attemptNumber}
                  className="border border-[#8e7448]/50 bg-[#f4ead3]/80 px-4 py-2.5 text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 font-typewriter text-[11px] text-[#544231]">
                    <span>
                      Filing #{att.attemptNumber} — {att.correctCount}/
                      {att.totalQuestions} questions ·{" "}
                      {att.evidence.length} exhibits (
                      {att.evidenceOk ? "accepted" : "incomplete"})
                    </span>
                    <span className={att.allCorrect ? "text-[#2f4a3a]" : "text-[#7a1f1f]"}>
                      {att.allCorrect ? "ACCEPTED" : "RETURNED"}
                    </span>
                  </div>
                  <p className="font-body mt-1 text-sm italic text-[#2b2118]">
                    {att.message}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </article>
  );
}

interface CaseClosedTabProps {
  finalData: FinalPayload | null;
  loading: boolean;
  error: string | null;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onRetryLoad: () => void;
}

export function CaseClosedTab({
  finalData,
  loading,
  error,
  soundEnabled,
  onToggleSound,
  onRetryLoad,
}: CaseClosedTabProps) {
  const [revealSolution, setRevealSolution] = useState(false);
  const [animKey, setAnimKey] = useState(0);
  const playedInitialRef = useRef(false);

  useEffect(() => {
    if (!finalData || !soundEnabled || playedInitialRef.current) return;
    playedInitialRef.current = true;
    const t = window.setTimeout(() => {
      playStampThump();
    }, 460);
    return () => window.clearTimeout(t);
  }, [finalData, soundEnabled]);

  const handleReplayStamp = () => {
    setAnimKey((k) => k + 1);
    if (soundEnabled) {
      window.setTimeout(() => playStampThump(), 460);
    }
  };

  if (loading) {
    return (
      <div className="parchment-sheet mx-auto max-w-3xl px-8 py-14 text-center">
        <p className="font-typewriter text-sm tracking-widest text-[#544231] uppercase">
          Breaking the sealing wax at the Ashcombe Police Records Office…
        </p>
      </div>
    );
  }

  if (error || !finalData) {
    return (
      <div className="parchment-sheet mx-auto max-w-3xl px-8 py-14 text-center">
        <p className="font-body text-lg text-[#7a1f1f]">
          {error ||
            "The sealed closing folio remains locked until all findings are accepted."}
        </p>
        <button
          type="button"
          onClick={onRetryLoad}
          className="font-typewriter mt-4 cursor-pointer rounded-[2px] border border-[#6c531c] bg-[#e7d7b3] px-4 py-2 text-xs tracking-wider text-[#2b2118] uppercase"
        >
          Check vault again
        </button>
      </div>
    );
  }

  const { page8, personalMessage, hintsUsedCount, attemptCount, solutionRecap } =
    finalData;

  return (
    <article
      aria-labelledby="case-closed-heading"
      className="animate-sheet-reveal parchment-sheet paper-grain uneven-edge relative mx-auto max-w-3xl overflow-hidden px-6 py-9 sm:px-12 sm:py-12"
    >
      <div
        aria-hidden="true"
        className="foxing-spots pointer-events-none absolute inset-0 opacity-75"
      />

      {/* Quiet sound toggle & stamp replay bar */}
      <div className="mb-6 flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={onToggleSound}
          aria-pressed={soundEnabled}
          className="font-typewriter inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#7b6138]/60 bg-[#eadab4] px-2.5 py-1 text-[10px] tracking-wider text-[#2b2118] uppercase hover:bg-[#dec795]"
        >
          {soundEnabled ? (
            <>
              <Volume2 className="h-3.5 w-3.5 text-[#2f4a3a]" aria-hidden="true" />
              Stamp sound: ON
            </>
          ) : (
            <>
              <VolumeX className="h-3.5 w-3.5 text-[#544231]" aria-hidden="true" />
              Stamp sound: OFF
            </>
          )}
        </button>
        <button
          type="button"
          onClick={handleReplayStamp}
          className="font-typewriter inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-[#7b6138]/60 bg-[#eadab4] px-2.5 py-1 text-[10px] tracking-wider text-[#2b2118] uppercase hover:bg-[#dec795]"
        >
          <RotateCw className="h-3 w-3" aria-hidden="true" />
          Re-stamp
        </button>
      </div>

      {/* Cracking wax seal + animated thumping CASE CLOSED stamp */}
      <div
        key={animKey}
        className="mb-6 flex flex-col items-center justify-center gap-4 border-b-2 border-[#2b2118]/75 pb-7 text-center"
      >
        <WaxSealSvg
          label="AH"
          size={76}
          cracked
          ariaLabel="Cracked Ashcombe Hall wax seal"
        />

        <div className="animate-stamp-thump my-1">
          <RubberStamp
            text="CASE CLOSED"
            tone="oxblood"
            rotateClass="-rotate-6"
            size="lg"
            className="px-6 py-2 text-xl sm:text-3xl"
          />
        </div>

        <p className="font-typewriter text-xs tracking-[0.24em] text-[#544231] uppercase">
          {page8.dateline}
        </p>
        <h2
          id="case-closed-heading"
          className="font-heading text-3xl text-[#2b2118] sm:text-4xl"
        >
          The Blackthorn Affair
        </h2>
      </div>

      {/* Verbatim Page 8 closing text */}
      <div className="space-y-4">
        {page8.paragraphs.map((p, idx) => (
          <p
            key={idx}
            className={`font-body text-lg leading-[1.82] text-[#2b2118] sm:text-xl ${
              idx === 0 ? "drop-cap" : ""
            }`}
          >
            {p}
          </p>
        ))}
      </div>

      <OrnamentalDivider glyph="✦  ❦  ⁂" />

      {/* PERSONAL_MESSAGE from env var */}
      <section
        aria-labelledby="personal-msg-heading"
        className="aged-tan-sheet relative border-2 border-[#a8863a] px-6 py-6 text-center shadow-inner sm:px-9"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-1.5 border border-[#7b6138]/45"
        />
        <h3
          id="personal-msg-heading"
          className="font-typewriter text-xs tracking-[0.22em] text-[#7a1f1f] uppercase"
        >
          {page8.personalMessageHeading}
        </h3>
        <p className="font-hand mt-3 text-2xl leading-relaxed whitespace-pre-line text-[#2b2118] sm:text-3xl">
          {personalMessage}
        </p>
      </section>

      {/* Quiet final dossier tally + official closing status line */}
      <div className="mt-7 space-y-2 border-y border-[#8e7448]/65 py-4 text-center">
        <p className="font-typewriter text-xs tracking-[0.18em] text-[#2b2118] uppercase sm:text-sm">
          {page8.statusLine}
        </p>
        <p className="font-typewriter text-[11px] tracking-widest text-[#544231]">
          Hints consulted: {hintsUsedCount} · Filings lodged: {attemptCount}
        </p>
      </div>

      {/* Reveal full solution recap toggle */}
      <div className="mt-8 text-center">
        <button
          type="button"
          aria-expanded={revealSolution}
          onClick={() => setRevealSolution((v) => !v)}
          className="font-typewriter inline-flex cursor-pointer items-center gap-2 rounded-[2px] border-2 border-[#2b2118] bg-[#2f4a3a] px-5 py-2.5 text-xs tracking-[0.16em] text-[#f4ead3] uppercase shadow transition hover:bg-[#22372a]"
        >
          {revealSolution ? "Fold away the full solution" : "Reveal the full solution"}
          {revealSolution ? (
            <ChevronUp className="h-4 w-4 text-[#dfc17a]" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[#dfc17a]" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Victorian-styled post-solve solution recap from server/secret.json */}
      {revealSolution && (
        <section
          aria-label="Full Case Solution Recap"
          className="animate-sheet-reveal mt-8 space-y-7 border-t-2 border-double border-[#7a1f1f]/65 pt-7"
        >
          <div className="text-center">
            <p className="font-typewriter text-[10px] tracking-[0.24em] text-[#7a1f1f] uppercase">
              Inspector&apos;s Sealed Summary · Unsealed Record
            </p>
            <h3 className="font-heading mt-1 text-2xl text-[#2b2118]">
              The Three Reversals
            </h3>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {solutionRecap.threeReversals.map((rev, idx) => (
              <div
                key={rev.title}
                className="aged-tan-sheet border-t-4 border-[#7a1f1f] p-4 shadow-sm"
              >
                <p className="font-typewriter text-[10px] tracking-widest text-[#7a1f1f] uppercase">
                  Reversal {["I", "II", "III"][idx]}
                </p>
                <h4 className="font-heading mt-1 text-xl text-[#2b2118]">
                  {rev.title}
                </h4>
                <p className="font-body mt-2 text-sm leading-relaxed text-[#2b2118]">
                  {rev.text}
                </p>
              </div>
            ))}
          </div>

          <div className="space-y-3 border border-[#8e7448]/60 bg-[#f6eedb] p-5">
            <h4 className="font-heading text-xl text-[#7a1f1f]">
              {solutionRecap.culpritMethodMotive.heading}
            </h4>
            <p className="font-body text-base leading-relaxed text-[#2b2118]">
              {solutionRecap.culpritMethodMotive.culprit}
            </p>
            <p className="font-body text-base leading-relaxed text-[#2b2118]">
              <strong className="font-typewriter text-xs tracking-wider text-[#544231] uppercase">
                Method.{" "}
              </strong>
              {solutionRecap.culpritMethodMotive.method}
            </p>
            <p className="font-body text-base leading-relaxed text-[#2b2118]">
              {solutionRecap.culpritMethodMotive.aftermath}
            </p>
          </div>

          <div>
            <h4 className="font-heading small-caps border-b border-[#a8863a] pb-1 text-xl text-[#2b2118]">
              Chain of Deduction
            </h4>
            <ol className="mt-3 space-y-2">
              {solutionRecap.chainOfDeduction.map((row, idx) => (
                <li
                  key={row.step}
                  className="font-body flex items-baseline gap-2.5 text-base leading-relaxed text-[#2b2118]"
                >
                  <span className="font-typewriter shrink-0 text-xs text-[#7a1f1f]">
                    {idx + 1}.
                  </span>
                  <span>
                    <strong className="font-heading font-normal text-[#2b2118]">
                      {row.step}.
                    </strong>{" "}
                    {row.text}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div>
            <h4 className="font-heading small-caps border-b border-[#a8863a] pb-1 text-xl text-[#2b2118]">
              How Every Other Suspect Is Cleared
            </h4>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {solutionRecap.clearedSuspects.map((cs) => (
                <div
                  key={cs.name}
                  className="border border-[#2f4a3a]/40 bg-[#f2ecdc] p-3.5"
                >
                  <h5 className="font-heading text-lg text-[#2b2118]">
                    {cs.name}
                  </h5>
                  <p className="font-body mt-1 text-sm text-[#4a3929]">
                    <span className="font-typewriter text-[10px] text-[#7a1f1f] uppercase">
                      Why suspicious:{" "}
                    </span>
                    {cs.suspicious}
                  </p>
                  <p className="font-body mt-1 text-sm text-[#1f3327]">
                    <span className="font-typewriter text-[10px] text-[#2f4a3a] uppercase">
                      Why innocent:{" "}
                    </span>
                    {cs.innocent}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
