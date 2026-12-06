"use client";

import React from "react";
import type { SuspectId } from "@/lib/types";

/** Engraved-style 1928 cameo silhouettes (pure inline SVG, zero photos). */
export function SuspectSilhouette({
  suspectId,
  name,
  className = "w-24 h-28",
}: {
  suspectId: SuspectId;
  name: string;
  className?: string;
}) {
  const patternId = `hatch-${suspectId}`;

  return (
    <svg
      viewBox="0 0 120 148"
      className={`select-none ${className}`}
      role="img"
      aria-label={`Engraved silhouette portrait of ${name}`}
    >
      <defs>
        <pattern
          id={patternId}
          width="4"
          height="4"
          patternUnits="userSpaceOnUse"
        >
          <line
            x1="0"
            y1="2"
            x2="4"
            y2="2"
            stroke="#5a4531"
            strokeWidth="0.65"
            opacity="0.34"
          />
        </pattern>
        <clipPath id={`oval-${suspectId}`}>
          <ellipse cx="60" cy="72" rx="46" ry="58" />
        </clipPath>
      </defs>

      {/* Cream vignette portrait card */}
      <rect
        x="2"
        y="2"
        width="116"
        height="144"
        rx="2"
        fill="#ece0c3"
        stroke="#7b6138"
        strokeWidth="1.5"
      />
      <rect
        x="6"
        y="6"
        width="108"
        height="136"
        fill="none"
        stroke="#a8863a"
        strokeWidth="0.8"
        strokeDasharray="2 1.5"
      />

      {/* Oval background with fine copperplate hatching */}
      <ellipse cx="60" cy="72" rx="46" ry="58" fill="#dfd0ab" />
      <ellipse cx="60" cy="72" rx="46" ry="58" fill={`url(#${patternId})`} />

      {/* Distinct 1928 profile silhouettes */}
      <g clipPath={`url(#oval-${suspectId})`} fill="#2b2118">
        {suspectId === "lady-beatrice" && (
          <>
            {/* Swept Edwardian chignon + composed profile + pearl collar */}
            <ellipse cx="37" cy="54" rx="13" ry="11" />
            <path d="M40 44 C46 28, 70 28, 76 44 C78 50, 81 55, 84 61 L80 64 C82 67, 81 70, 78 72 C79 75, 76 79, 71 80 C68 86, 68 92, 72 97 C86 102, 98 112, 102 136 L18 136 C22 112, 34 102, 48 97 C51 91, 50 84, 46 78 C38 71, 36 58, 40 44 Z" />
            {/* Pearl necklace & drop earring accent in parchment ink */}
            <circle cx="57" cy="72" r="2.2" fill="#ece0c3" />
            <circle cx="57" cy="76.5" r="1.4" fill="#ece0c3" />
            <path
              d="M47 101 Q60 112 74 101"
              fill="none"
              stroke="#ece0c3"
              strokeWidth="2.4"
              strokeDasharray="2.6 2.8"
              strokeLinecap="round"
            />
          </>
        )}

        {suspectId === "julian-cross" && (
          <>
            {/* Neat slicked hair, crisp nose, spectacles, stiff wing collar */}
            <path d="M38 56 C36 37, 50 28, 67 31 C76 33, 80 41, 79 49 C82 54, 86 58, 86 62 L81 65 C82 68, 81 71, 79 73 C80 77, 76 82, 69 83 C67 89, 68 94, 72 98 C86 104, 98 113, 102 136 L18 136 C22 113, 33 103, 47 98 C50 92, 49 85, 45 78 C40 72, 38 64, 38 56 Z" />
            {/* Wire spectacles glint */}
            <circle cx="77" cy="56" r="4.8" fill="none" stroke="#dfd0ab" strokeWidth="1.2" />
            <line x1="72" y1="56" x2="60" y2="54" stroke="#dfd0ab" strokeWidth="1" />
            {/* Wing collar & tie cutout */}
            <polygon points="52,99 63,119 72,99 63,104" fill="#dfd0ab" />
            <polygon points="61,103 65,103 66,120 63,124 60,120" fill="#2b2118" />
          </>
        )}

        {suspectId === "dr-marsh" && (
          <>
            {/* Distinguished brow, neat moustache/goatee, coat collar */}
            <path d="M38 55 C38 37, 51 28, 68 32 C76 35, 79 44, 79 51 C82 56, 86 60, 85 64 L81 66 C85 69, 86 72, 81 74 C81 77, 79 82, 74 87 C69 87, 67 85, 65 84 C65 90, 67 95, 72 99 C88 104, 100 113, 104 136 L16 136 C20 113, 31 104, 46 99 C49 92, 48 84, 44 77 C39 70, 38 62, 38 55 Z" />
            {/* Collar V & subtle lapel line */}
            <path d="M49 99 L62 126 L74 99" fill="none" stroke="#dfd0ab" strokeWidth="1.6" />
            <circle cx="62" cy="112" r="2" fill="#dfd0ab" />
          </>
        )}

        {suspectId === "nora-finch" && (
          <>
            {/* 1920s wavy bob + artist beret + scarf */}
            <path d="M29 44 C34 26, 62 21, 78 33 C73 39, 64 40, 48 44 C38 46, 31 47, 29 44 Z" />
            <path d="M34 50 C34 38, 49 32, 68 35 C77 38, 79 47, 79 54 C82 58, 84 62, 83 65 L79 67 C80 70, 79 73, 77 75 C76 79, 72 82, 67 82 C65 88, 66 93, 70 98 C84 103, 95 113, 99 136 L21 136 C24 114, 34 104, 47 98 C49 92, 47 86, 42 84 C32 82, 29 74, 33 65 C30 59, 31 54, 34 50 Z" />
            {/* Artist scarf engraving lines */}
            <path d="M44 99 Q60 109 75 100" fill="none" stroke="#dfd0ab" strokeWidth="1.5" />
            <path d="M42 104 Q58 115 76 105" fill="none" stroke="#dfd0ab" strokeWidth="1" />
          </>
        )}

        {suspectId === "thomas-reed" && (
          <>
            {/* Tweed flat cap with brim + rugged profile + heavy coat collar */}
            <path d="M33 45 C37 30, 62 27, 81 36 L93 43 C94 45, 86 46, 76 46 L34 49 Z" />
            <path d="M37 48 L77 45 C79 51, 80 55, 85 60 C85 63, 81 65, 80 67 C82 70, 81 73, 78 75 C78 80, 75 84, 67 85 C67 91, 69 96, 74 99 C90 103, 102 114, 106 136 L14 136 C18 114, 29 103, 44 98 C46 92, 44 85, 41 79 C36 72, 35 58, 37 48 Z" />
            {/* Cap seam & wool scarf texture */}
            <path d="M36 47 L78 44" stroke="#dfd0ab" strokeWidth="1.3" />
            <path d="M42 100 C54 94, 68 94, 78 101" fill="none" stroke="#dfd0ab" strokeWidth="1.4" />
          </>
        )}

        {suspectId === "mrs-bell" && (
          <>
            {/* Tidy topknot bun + ruffled housekeeper cap + high collar with cameo brooch */}
            <circle cx="43" cy="34" r="9.5" />
            <path d="M33 38 C36 22, 56 20, 63 30 C54 31, 44 34, 33 38 Z" fill="#f1e6cc" stroke="#2b2118" strokeWidth="1.3" />
            <path d="M36 53 C36 37, 51 29, 68 33 C76 36, 78 46, 79 53 C82 58, 84 61, 83 64 L79 66 C80 69, 79 72, 76 74 C76 79, 72 82, 66 83 C66 89, 68 94, 72 97 C87 103, 98 114, 102 136 L18 136 C21 114, 32 103, 47 97 C50 91, 49 85, 44 79 C38 72, 36 62, 36 53 Z" />
            {/* Cameo brooch at throat */}
            <ellipse cx="62" cy="102" rx="4.5" ry="5.5" fill="#dfd0ab" />
            <ellipse cx="62" cy="102" rx="2.3" ry="3.1" fill="#2b2118" />
          </>
        )}

        {suspectId === "arthur-pembroke" && (
          <>
            {/* Sharp solicitor profile + swept waves + high notched lapels + monocle cord */}
            <path d="M37 54 C36 35, 50 26, 68 29 C77 31, 81 37, 79 44 C78 48, 80 54, 86 60 L80 64 C82 67, 81 70, 78 72 C79 76, 76 81, 68 82 C67 89, 69 94, 73 98 C89 103, 100 113, 104 136 L16 136 C20 113, 31 103, 46 98 C49 91, 48 84, 44 78 C39 71, 37 62, 37 54 Z" />
            {/* Monocle & crisp tie */}
            <circle cx="75" cy="54" r="4.2" fill="none" stroke="#dfd0ab" strokeWidth="1.2" />
            <path d="M75 58 Q74 82 69 104" fill="none" stroke="#dfd0ab" strokeWidth="0.9" strokeDasharray="1.8 1.4" />
            <polygon points="52,99 63,121 74,99 63,105" fill="#dfd0ab" />
          </>
        )}
      </g>

      {/* Double engraved oval frame */}
      <ellipse
        cx="60"
        cy="72"
        rx="46"
        ry="58"
        fill="none"
        stroke="#2b2118"
        strokeWidth="1.8"
      />
      <ellipse
        cx="60"
        cy="72"
        rx="49"
        ry="61"
        fill="none"
        stroke="#7b6138"
        strokeWidth="0.8"
      />

      {/* Tiny engraved plate code */}
      <text
        x="60"
        y="139"
        textAnchor="middle"
        fontSize="7"
        fill="#544231"
        fontFamily="monospace"
        letterSpacing="1.6"
      >
        AH-1928
      </text>
    </svg>
  );
}
