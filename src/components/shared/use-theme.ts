"use client";

import * as React from "react";
import { THEME_KEY } from "./theme-script";

const EVENT = "tiply-theme";

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  return () => window.removeEventListener(EVENT, onChange);
}

/** The class on <html> is the single source of truth. */
export function useTheme() {
  const isDark = React.useSyncExternalStore(
    subscribe,
    () => document.documentElement.classList.contains("dark"),
    () => false
  );

  const toggleTheme = () => {
    const next = !isDark;
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem(THEME_KEY, next ? "dark" : "light");
    window.dispatchEvent(new Event(EVENT));
  };

  return { isDark, toggleTheme };
}
