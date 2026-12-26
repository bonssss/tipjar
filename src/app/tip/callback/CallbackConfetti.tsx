"use client";

import * as React from "react";
import confetti from "canvas-confetti";

export function CallbackConfetti() {
  React.useEffect(() => {
    confetti({
      particleCount: 90,
      spread: 75,
      startVelocity: 42,
      origin: { y: 0.45 },
      shapes: ["square"],
      colors: ["#ffc21a", "#2fc9b0", "#b79bff", "#d4f25a"],
      disableForReducedMotion: true,
    });
  }, []);
  return null;
}
