"use client";

import * as React from "react";
import Link from "next/link";
import { Azmari, MAX_NOTES } from "@/components/shared/azmari";
import { noteColor } from "@/components/shared/notes";
import { buttonVariants } from "@/components/ui/button";

const AMOUNTS = [50, 100, 200, 500];

/** The poster, and a toy tip page: each button sticks a note on the singer. */
export function HeroStage({ startHref, startLabel }: { startHref: string; startLabel: string }) {
  const [notes, setNotes] = React.useState([100]);
  const full = notes.length >= MAX_NOTES;

  return (
    <section className="relative overflow-hidden bg-stage text-poster">
      <div className="mx-auto grid max-w-[82rem] px-5 sm:px-8 lg:min-h-[min(46rem,calc(100dvh-4.5rem))] lg:grid-cols-[1.08fr_1fr]">
        <div className="relative z-10 pt-10 pb-6 lg:self-center lg:py-14">
          <h1 className="text-[clamp(2.35rem,5.1vw,4.6rem)] leading-[1.02]">Good work deserves a note on the forehead</h1>
          <p className="mt-6 max-w-[33rem] text-lg leading-relaxed font-medium sm:text-xl">
            When an azmari sings a good verse, someone gets up and sticks birr on their forehead. Tiply does that with a
            link, for whatever you&apos;re good at.
          </p>
          <Link href={startHref} className={buttonVariants({ variant: "poster", size: "lg", className: "mt-8" })}>
            {startLabel}
          </Link>

          <div className="mt-10">
            <p className="font-bold" aria-live="polite">
              {full ? "No room left. What a night." : "Go on, stick one on. It's only a demo."}
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              {full ? (
                <button
                  type="button"
                  onClick={() => setNotes([])}
                  className="h-16 cursor-pointer rounded-md border-2 border-poster px-6 font-bold hover:bg-poster/10"
                >
                  Next singer
                </button>
              ) : (
                AMOUNTS.map((a) => (
                  <button
                    key={a}
                    type="button"
                    aria-label={`Stick on ${a} birr`}
                    onClick={() => setNotes((n) => [...n, a])}
                    style={{ "--note": noteColor(a) } as React.CSSProperties}
                    className="note h-16 w-30 cursor-pointer pr-7 font-display text-xl transition-transform hover:-translate-y-1 hover:-rotate-3 active:scale-95"
                  >
                    {a}
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="relative -mx-5 min-h-[24rem] sm:min-h-[34rem] lg:mx-0">
          <div className="absolute top-[4%] left-1/2 aspect-square w-[min(118%,46rem)] -translate-x-1/2 rounded-full bg-spot" />
          <Azmari
            notes={notes}
            className="absolute bottom-0 left-1/2 w-[min(100%,27rem)] -translate-x-1/2 sm:w-[36rem] lg:w-[min(112%,42rem)]"
          />
        </div>
      </div>
    </section>
  );
}
