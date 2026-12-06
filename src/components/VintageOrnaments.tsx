"use client";

import React from "react";

export function OrnamentalDivider({
  glyph = "✦  ❦  ⁂",
  className = "",
}: {
  glyph?: string;
  className?: string;
}) {
  return (
    <div
      className={`my-6 flex items-center justify-center gap-4 text-[#6c531c] select-none ${className}`}
      role="separator"
      aria-hidden="true"
    >
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#a8863a]/70 to-[#6c531c]/70" />
      <span className="font-heading text-sm tracking-[0.28em] text-[#7a1f1f]/80">
        {glyph}
      </span>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#a8863a]/70 to-[#6c531c]/70" />
    </div>
  );
}

export function PaperClipSvg({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 72"
      className={`pointer-events-none select-none drop-shadow-[0_2px_2px_rgba(0,0,0,0.35)] ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M11 54 V16 C11 8 23 8 23 16 V56 C23 66 7 66 7 56 V20 C7 14 17 14 17 20 V49"
        fill="none"
        stroke="#6d5d44"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M11 54 V16 C11 8 23 8 23 16 V56 C23 66 7 66 7 56 V20 C7 14 17 14 17 20 V49"
        fill="none"
        stroke="#d8c084"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeDasharray="18 6"
      />
    </svg>
  );
}

export function BrassPinSvg({
  tone = "brass",
  className = "",
}: {
  tone?: "brass" | "oxblood" | "green";
  className?: string;
}) {
  const fillOuter =
    tone === "oxblood" ? "#7a1f1f" : tone === "green" ? "#2f4a3a" : "#8b6c2a";
  const fillInner =
    tone === "oxblood" ? "#b33a3a" : tone === "green" ? "#4f755e" : "#dfc074";
  return (
    <svg
      viewBox="0 0 24 24"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      <ellipse cx="13.5" cy="14.5" rx="7" ry="6.2" fill="rgba(16,10,5,0.42)" />
      <circle cx="11.5" cy="11.5" r="7.5" fill={fillOuter} stroke="#2b2118" strokeWidth="1" />
      <circle cx="10" cy="9.8" r="4.2" fill={fillInner} opacity="0.72" />
      <circle cx="8.8" cy="8.4" r="1.5" fill="#fff6df" opacity="0.85" />
    </svg>
  );
}

export function BrassClaspSvg({
  open = false,
  className = "",
}: {
  open?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 110 88"
      className={`select-none drop-shadow-[0_4px_6px_rgba(0,0,0,0.48)] ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="brassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#dfc17a" />
          <stop offset="45%" stopColor="#a8863a" />
          <stop offset="100%" stopColor="#624917" />
        </linearGradient>
      </defs>
      {/* Red binder twine tied around eyelets */}
      <path
        d={open ? "M26 44 Q55 68 92 78" : "M24 44 C44 38, 66 38, 86 44 C66 50, 44 50, 24 44 Z"}
        fill="none"
        stroke="#7a1f1f"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d={open ? "M84 44 Q98 58 106 62" : "M55 44 C64 56, 74 64, 88 68"}
        fill="none"
        stroke="#621717"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Left brass plate */}
      <rect
        x="10"
        y="26"
        width="36"
        height="36"
        rx="18"
        fill="url(#brassGrad)"
        stroke="#3e2d0e"
        strokeWidth="1.5"
      />
      <circle cx="28" cy="44" r="9" fill="#3a2a11" stroke="#dfc17a" strokeWidth="1.4" />
      <circle cx="28" cy="44" r="4" fill="#a8863a" />
      {/* Right brass tab button */}
      <rect
        x="64"
        y="26"
        width="36"
        height="36"
        rx="18"
        fill="url(#brassGrad)"
        stroke="#3e2d0e"
        strokeWidth="1.5"
      />
      <circle cx="82" cy="44" r="9" fill="#3a2a11" stroke="#dfc17a" strokeWidth="1.4" />
      <circle cx="82" cy="44" r="4" fill="#a8863a" />
      {/* Center decorative tongue */}
      <rect
        x="40"
        y="37"
        width="30"
        height="14"
        rx="4"
        fill="url(#brassGrad)"
        stroke="#3e2d0e"
        strokeWidth="1.2"
        opacity={open ? 0.3 : 0.95}
      />
      <circle cx="48" cy="44" r="2" fill="#3e2d0e" opacity={open ? 0.3 : 1} />
      <circle cx="62" cy="44" r="2" fill="#3e2d0e" opacity={open ? 0.3 : 1} />
    </svg>
  );
}

export function WaxSealSvg({
  label = "AH",
  size = 64,
  cracked = false,
  className = "",
  ariaLabel,
}: {
  label?: string;
  size?: number;
  cracked?: boolean;
  className?: string;
  ariaLabel?: string;
}) {
  if (cracked) {
    return (
      <div
        className={`relative inline-flex items-center justify-center ${className}`}
        style={{ width: size + 28, height: size }}
        role={ariaLabel ? "img" : undefined}
        aria-label={ariaLabel}
        aria-hidden={!ariaLabel}
      >
        {/* Left half */}
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          className="animate-seal-left absolute drop-shadow-[0_4px_6px_rgba(0,0,0,0.45)]"
        >
          <defs>
            <clipPath id="sealLeftClip">
              <polygon points="0,0 52,0 44,24 56,48 42,74 50,100 0,100" />
            </clipPath>
            <radialGradient id="waxLeftGrad" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#a83232" />
              <stop offset="55%" stopColor="#7a1f1f" />
              <stop offset="100%" stopColor="#460e0e" />
            </radialGradient>
          </defs>
          <g clipPath="url(#sealLeftClip)">
            <path
              d="M50 4 C60 2 68 9 77 12 C86 15 91 24 94 33 C98 43 93 52 94 62 C95 72 86 79 81 86 C75 94 63 94 53 96 C42 98 32 94 23 88 C14 82 10 72 6 62 C3 52 8 42 7 32 C6 21 16 15 24 10 C33 5 41 6 50 4 Z"
              fill="url(#waxLeftGrad)"
              stroke="#3b0c0c"
              strokeWidth="2"
            />
            <circle cx="50" cy="50" r="32" fill="none" stroke="#b94e4e" strokeWidth="2.5" opacity="0.55" />
            <circle cx="50" cy="50" r="28" fill="none" stroke="#420d0d" strokeWidth="1.5" />
            <text
              x="50"
              y="57"
              textAnchor="middle"
              fill="#f1d7c4"
              fontSize="24"
              fontFamily="Georgia, serif"
              fontWeight="bold"
              letterSpacing="2"
              opacity="0.88"
            >
              {label}
            </text>
          </g>
        </svg>

        {/* Right half */}
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          className="animate-seal-right absolute drop-shadow-[0_4px_6px_rgba(0,0,0,0.45)]"
        >
          <defs>
            <clipPath id="sealRightClip">
              <polygon points="52,0 100,0 100,100 50,100 42,74 56,48 44,24" />
            </clipPath>
            <radialGradient id="waxRightGrad" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#a83232" />
              <stop offset="55%" stopColor="#7a1f1f" />
              <stop offset="100%" stopColor="#460e0e" />
            </radialGradient>
          </defs>
          <g clipPath="url(#sealRightClip)">
            <path
              d="M50 4 C60 2 68 9 77 12 C86 15 91 24 94 33 C98 43 93 52 94 62 C95 72 86 79 81 86 C75 94 63 94 53 96 C42 98 32 94 23 88 C14 82 10 72 6 62 C3 52 8 42 7 32 C6 21 16 15 24 10 C33 5 41 6 50 4 Z"
              fill="url(#waxRightGrad)"
              stroke="#3b0c0c"
              strokeWidth="2"
            />
            <circle cx="50" cy="50" r="32" fill="none" stroke="#b94e4e" strokeWidth="2.5" opacity="0.55" />
            <circle cx="50" cy="50" r="28" fill="none" stroke="#420d0d" strokeWidth="1.5" />
            <text
              x="50"
              y="57"
              textAnchor="middle"
              fill="#f1d7c4"
              fontSize="24"
              fontFamily="Georgia, serif"
              fontWeight="bold"
              letterSpacing="2"
              opacity="0.88"
            >
              {label}
            </text>
          </g>
        </svg>
      </div>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={`select-none drop-shadow-[0_3px_5px_rgba(0,0,0,0.42)] ${className}`}
      role={ariaLabel ? "img" : undefined}
      aria-label={ariaLabel}
      aria-hidden={!ariaLabel}
      focusable="false"
    >
      <defs>
        <radialGradient id={`waxGrad-${label}-${size}`} cx="34%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#b03636" />
          <stop offset="52%" stopColor="#7a1f1f" />
          <stop offset="100%" stopColor="#420c0c" />
        </radialGradient>
      </defs>
      <path
        d="M50 4 C60 2 68 9 77 12 C86 15 91 24 94 33 C98 43 93 52 94 62 C95 72 86 79 81 86 C75 94 63 94 53 96 C42 98 32 94 23 88 C14 82 10 72 6 62 C3 52 8 42 7 32 C6 21 16 15 24 10 C33 5 41 6 50 4 Z"
        fill={`url(#waxGrad-${label}-${size})`}
        stroke="#390b0b"
        strokeWidth="2"
      />
      <circle cx="50" cy="50" r="33" fill="none" stroke="#c85a5a" strokeWidth="2.2" opacity="0.45" />
      <circle cx="50" cy="50" r="28" fill="none" stroke="#3f0b0b" strokeWidth="1.6" />
      <text
        x="50"
        y="57"
        textAnchor="middle"
        fill="#f5dfd0"
        fontSize={label.length > 2 ? "18" : "24"}
        fontFamily="Georgia, serif"
        fontWeight="bold"
        letterSpacing="1.5"
        opacity="0.92"
      >
        {label}
      </text>
    </svg>
  );
}

export function EvidenceTag({
  id,
  examined = false,
  className = "",
}: {
  id: string;
  examined?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 select-none ${className}`}
      aria-label={`Evidence tag ${id}${examined ? ", examined" : ""}`}
    >
      {/* Twine loop */}
      <svg
        width="18"
        height="14"
        viewBox="0 0 18 14"
        className="-mr-2.5 shrink-0"
        aria-hidden="true"
      >
        <path
          d="M1 3 Q8 1 15 7 Q8 12 2 10"
          fill="none"
          stroke="#8a6c40"
          strokeWidth="1.5"
          strokeDasharray="2 1"
        />
      </svg>
      <span className="relative inline-flex items-center gap-1.5 rounded-r-[3px] border border-[#7c6137] bg-[#e9d8b4] py-0.5 pr-2.5 pl-3 font-typewriter text-[11px] font-normal tracking-wider text-[#2b2118] shadow-[1px_2px_3px_rgba(0,0,0,0.22)]">
        {/* Brass eyelet hole */}
        <span
          className="h-2 w-2 rounded-full border border-[#6c531c] bg-[#281b12]/70"
          aria-hidden="true"
        />
        <span>{id}</span>
        {examined && (
          <span
            className="ml-0.5 font-sans text-xs font-bold text-[#2f4a3a]"
            title="Examined"
          >
            ✓
          </span>
        )}
      </span>
    </span>
  );
}

export function RubberStamp({
  text,
  tone = "oxblood",
  rotateClass = "-rotate-6",
  size = "md",
  className = "",
}: {
  text: string;
  tone?: "oxblood" | "green";
  rotateClass?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizeClass =
    size === "sm"
      ? "text-[10px] px-2 py-0.5 border-[1.8px]"
      : size === "lg"
        ? "text-base sm:text-xl px-4 py-1.5 border-[3px]"
        : "text-xs sm:text-sm px-3 py-1 border-2";
  return (
    <span
      role="img"
      aria-label={`Stamp: ${text}`}
      className={`rubber-stamp ${tone === "green" ? "rubber-stamp-green" : ""} ${sizeClass} ${rotateClass} select-none ${className}`}
    >
      {text}
    </span>
  );
}
