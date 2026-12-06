import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  IM_Fell_English,
  IM_Fell_DW_Pica,
  Special_Elite,
  Caveat,
} from "next/font/google";
import "./globals.css";

const imFellEnglish = IM_Fell_English({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-heading",
  display: "swap",
});

const imFellDwPica = IM_Fell_DW_Pica({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-body",
  display: "swap",
});

const specialElite = Special_Elite({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-typewriter",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-hand",
  display: "swap",
});

export const metadata: Metadata = {
  title: "The Blackthorn Affair · Case No. AH-1928-017",
  description:
    "A Murder at Ashcombe Hall — Ashcombe Police Records Office dossier for Detective Missi (December 1928).",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${imFellEnglish.variable} ${imFellDwPica.variable} ${specialElite.variable} ${caveat.variable}`}
    >
      <body className="desk-surface min-h-screen overflow-x-hidden text-[#2b2118] antialiased selection:bg-[#a8863a]/30 selection:text-[#1f160f]">
        {/* Shared invisible SVG filter definitions for paper grain, broken rubber-stamp ink, and deckle edges */}
        <svg
          aria-hidden="true"
          className="pointer-events-none fixed h-0 w-0 overflow-hidden"
          focusable="false"
        >
          <defs>
            <filter id="paper-grain-filter" x="0%" y="0%" width="100%" height="100%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.72"
                numOctaves="4"
                stitchTiles="stitch"
                result="noise"
              />
              <feColorMatrix
                type="matrix"
                values="0 0 0 0 0.24  0 0 0 0 0.17  0 0 0 0 0.10  0 0 0 0.08 0"
              />
            </filter>
            <filter id="stamp-rough-filter" x="-8%" y="-8%" width="116%" height="116%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.09"
                numOctaves="3"
                seed="7"
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="1.6"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
            <filter id="char-edge-filter" x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence
                type="turbulence"
                baseFrequency="0.05"
                numOctaves="4"
                seed="11"
                result="turb"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="turb"
                scale="6"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
        {children}
      </body>
    </html>
  );
}
