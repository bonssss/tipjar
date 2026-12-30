import * as React from "react";
import { cn } from "@/lib/utils";
import { noteColor } from "./notes";

const INK = "#2a0a28";

// Where each note lands, forehead first: x, y, tilt
const SPOTS = [
  [300, 186, -5],
  [196, 142, -34],
  [408, 146, 30],
  [300, 92, 7],
  [136, 520, -20],
  [214, 588, 9],
  [176, 236, -74],
  [92, 598, 24],
  [424, 240, 76],
  [380, 528, -12],
] as const;

export const MAX_NOTES = SPOTS.length;

function Note({ amount, spot }: { amount: number; spot: (typeof SPOTS)[number] }) {
  const [x, y, tilt] = spot;
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
      <g className="note-slap">
        <rect x="-61" y="-29" width="128" height="64" rx="4" fill={INK} opacity="0.28" />
        <rect x="-64" y="-32" width="128" height="64" rx="4" fill={noteColor(amount)} />
        <rect x="-58" y="-26" width="116" height="52" rx="2" fill="none" stroke={INK} strokeWidth="2" opacity="0.5" />
        <circle cx="36" cy="0" r="16" fill="none" stroke={INK} strokeWidth="2" opacity="0.5" />
        <circle cx="36" cy="0" r="9" fill={INK} opacity="0.25" />
        <text x="-20" y="10" textAnchor="middle" fontSize="27" fill={INK} fontFamily="var(--font-display)">
          {amount}
        </text>
      </g>
    </g>
  );
}

/** An azmari singing with a masinko. Each amount in `notes` is a banknote stuck on them. */
export function Azmari({ notes = [], className }: { notes?: number[]; className?: string }) {
  const id = React.useId();
  const onHead = (i: number) => [0, 1, 2, 3, 6, 8].includes(i);
  const shown = notes.slice(0, MAX_NOTES);
  const place = (head: boolean) =>
    shown.map((amount, i) => (onHead(i) === head ? <Note key={i} amount={amount} spot={SPOTS[i]} /> : null));

  return (
    <svg viewBox="0 0 600 640" className={cn("block w-full", className)} aria-hidden="true">
      <defs>
        <clipPath id={`${id}face`}>
          <path d="M202 250c0-86 38-124 98-124s98 38 98 124c0 92-40 160-98 160s-98-68-98-160Z" />
        </clipPath>
        <clipPath id={`${id}shirt`}>
          <path d="M20 640c4-128 84-172 212-196h136c128 24 208 68 212 196Z" />
        </clipPath>
        <clipPath id={`${id}mouth`}>
          <path d="M254 332q46 16 92 0-4 54-46 54t-46-54Z" />
        </clipPath>
      </defs>

      {/* Shirt with a woven tibeb band */}
      <g clipPath={`url(#${id}shirt)`}>
        <rect y="430" width="600" height="210" fill="#fff" />
        <path d="M372 430h228v210H330c40-60 56-130 42-210Z" fill="#ffd6e3" />
        <path d="M232 444c14 52 122 52 136 0l22 6c-20 84-160 84-180 0Z" fill="#2fc9b0" />
        <rect x="270" y="496" width="60" height="144" fill="#2fc9b0" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(300 ${520 + i * 40})`}>
            <path d="M0-19 26 0 0 19-26 0Z" fill={INK} />
            <path d="M0-10 14 0 0 10-14 0Z" fill={i % 2 ? "#ffc21a" : "#ff5233"} />
          </g>
        ))}
      </g>

      <g className="nodding">
        {/* Neck, hair, ears */}
        <path d="M250 360h100v84c-12 40-88 40-100 0Z" fill="#6c301f" />
        <path
          d="M300 46c-54-16-104 8-124 50-40 22-50 76-28 112-10 44 18 82 56 88h192c38-6 66-44 56-88 22-36 12-90-28-112-20-42-70-66-124-50Z"
          fill="#1f0a18"
        />
        <path d="M186 116c20-34 58-50 96-44" fill="none" stroke="#5a2a4c" strokeWidth="9" strokeLinecap="round" />
        <ellipse cx="200" cy="272" rx="20" ry="30" fill="#8a4229" />
        <ellipse cx="400" cy="272" rx="20" ry="30" fill="#6c301f" />

        {/* Face, lit from the left */}
        <g clipPath={`url(#${id}face)`}>
          <rect x="190" y="110" width="220" height="310" fill="#a4552f" />
          <path d="M330 110h80v310H282c52-50 72-90 62-150-6-50-4-100-14-160Z" fill="#8a4229" />
          <path d="M196 318c20 62 58 74 104 74s84-12 104-74v110H196Z" fill="#1f0a18" />
          <path d="M240 330q60-34 120 0l-8 46q-52 30-104 0Z" fill="#8a4229" />
        </g>
        <path d="M222 246q26-20 54-6M324 240q28-14 54 6" fill="none" stroke="#1f0a18" strokeWidth="10" strokeLinecap="round" />
        <path d="M228 272q22 17 46 0M326 272q24 17 46 0" fill="none" stroke="#1f0a18" strokeWidth="7" strokeLinecap="round" />
        <path d="M298 264c-4 22-18 36-14 44 6 8 28 8 34 0" fill="none" stroke="#6c301f" strokeWidth="7" strokeLinecap="round" />
        <path d="M250 326q24-14 50-6 26-8 50 6" fill="none" stroke="#1f0a18" strokeWidth="10" strokeLinecap="round" />
        <g clipPath={`url(#${id}mouth)`}>
          <rect x="250" y="325" width="100" height="65" fill="#3d0716" />
          <rect x="250" y="325" width="100" height="22" fill="#fff" />
          <ellipse cx="300" cy="388" rx="28" ry="18" fill="#ff5c6c" />
        </g>
        {place(true)}
      </g>

      {/* Masinko: diamond body, one string, long neck */}
      <g transform="rotate(9 470 520)">
        <rect x="463" y="222" width="16" height="330" rx="5" fill="#5b2412" />
        <rect x="436" y="246" width="66" height="11" rx="5" fill="#5b2412" />
        <path d="M471 454 558 548 471 642 384 548Z" fill="#5b2412" />
        <path d="M471 472 541 548 471 624 401 548Z" fill="#ffc98a" />
        <path d="M471 472 541 548 471 624Z" fill="#f2ac62" />
        <path d="M471 252v340" stroke="#fff" strokeWidth="3" />
        <rect x="450" y="566" width="42" height="8" rx="3" fill="#5b2412" />
        {/* Fingers round the neck */}
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x="446" y={350 + i * 19} width="48" height="17" rx="8.5" fill={i % 2 ? "#a4552f" : "#97492a"} />
        ))}
      </g>
      {place(false)}
      <g className="bowing">
        <path d="M282 534Q430 462 590 500" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" />
        <path d="M282 534 590 500" stroke="#fff" strokeWidth="4" />
        <rect x="262" y="506" width="66" height="52" rx="24" transform="rotate(-14 295 532)" fill="#a4552f" />
        <path d="M276 528q20-8 42-6M280 543q20-8 42-6" stroke="#6c301f" strokeWidth="4" strokeLinecap="round" fill="none" />
      </g>
    </svg>
  );
}
