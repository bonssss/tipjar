"use client";

import * as React from "react";
import { THEME_KEY } from "./theme-script";

const EVENT = "tiply-theme";

function savedTheme() {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null; // storage can be blocked
  }
}

function apply(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark);
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  return () => window.removeEventListener(EVENT, onChange);
}

/**
 * Follows the device until someone picks a theme, and keeps open tabs in step.
 * It also sets the theme on 404 and error pages, which the browser renders, so the inline script never runs there.
 */
export function ThemeSync() {
  React.useLayoutEffect(() => {
    const system = matchMedia("(prefers-color-scheme: dark)");
    const sync = () => {
      const saved = savedTheme();
      const dark = saved === "dark" || (saved !== "light" && system.matches);
      if (dark !== document.documentElement.classList.contains("dark")) apply(dark);
    };
    sync();
    window.addEventListener("storage", sync);
    system.addEventListener("change", sync);
    return () => {
      window.removeEventListener("storage", sync);
      system.removeEventListener("change", sync);
    };
  }, []);
  return null;
}

/** The class on <html> is the single source of truth. */
export function useTheme() {
  const isDark = React.useSyncExternalStore(
    subscribe,
    () => document.documentElement.classList.contains("dark"),
    () => false
  );

  /** Opens the new theme as a circle growing out of `from`, where the browser can. */
  const toggleTheme = (from: HTMLElement) => {
    const next = !isDark;
    try {
      localStorage.setItem(THEME_KEY, next ? "dark" : "light");
    } catch {
      // The choice still applies to this page
    }
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return apply(next);

    const box = from.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document
      .startViewTransition(() => apply(next))
      .ready.then(() =>
        document.documentElement.animate(
          { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 450, easing: "ease-out", pseudoElement: "::view-transition-new(root)" }
        )
      )
      .catch(() => {}); // skipped transitions still change the theme
  };

  return { isDark, toggleTheme };
}
