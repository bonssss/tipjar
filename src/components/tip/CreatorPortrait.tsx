"use client";

import * as React from "react";
import { Azmari } from "@/components/shared/azmari";
import { noteColor } from "@/components/shared/notes";
import { cn } from "@/lib/utils";

// Round the edge of the photo, so the face stays clear: left, top, tilt
const SPOTS = [
  ["50%", "2%", "-5deg"],
  ["4%", "24%", "-24deg"],
  ["97%", "30%", "18deg"],
  ["6%", "70%", "14deg"],
  ["95%", "74%", "-16deg"],
];

/** Their own photo with notes stuck round it, or the singer until a photo loads. */
export function CreatorPortrait({ src, notes }: { src: string | null; notes: number[] }) {
  const [loadedSrc, setLoadedSrc] = React.useState<string | null>(null);
  const loaded = !!src && src === loadedSrc;

  return (
    <div className="relative mt-8 min-h-72 flex-1 sm:min-h-96 lg:min-h-0" aria-hidden="true">
      <div className="absolute top-0 left-1/2 aspect-square w-[max(100%,34rem)] -translate-x-1/2 rounded-full bg-spot" />
      {src && (
        <div
          className={cn(
            "absolute bottom-0 left-1/2 aspect-[4/5] h-[88%] max-w-[78%] -translate-x-1/2",
            !loaded && "invisible"
          )}
        >
          {/* Avatars can live on any host, so they skip the image optimizer */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt=""
            // The photo can finish loading before React attaches onLoad
            ref={(el) => {
              if (el?.complete && el.naturalWidth > 0) setLoadedSrc(src);
            }}
            onLoad={() => setLoadedSrc(src)}
            className="size-full rounded-t-full bg-violet object-cover"
          />
          {loaded && notes.map((amount, i) => (
            <span
              key={i ? i : `chosen-${amount}`}
              className="absolute"
              style={{ left: SPOTS[i][0], top: SPOTS[i][1], transform: `translate(-50%, -50%) rotate(${SPOTS[i][2]})` }}
            >
              <span
                className="note note-slap flex h-11 w-22 items-center justify-center pr-5 font-display text-sm sm:h-16 sm:w-32 sm:pr-8 sm:text-xl"
                style={{ "--note": noteColor(amount) } as React.CSSProperties}
              >
                {Math.round(amount)}
              </span>
            </span>
          ))}
        </div>
      )}
      {!loaded && (
        <Azmari notes={notes.map(Math.round)} className="absolute bottom-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2" />
      )}
    </div>
  );
}
