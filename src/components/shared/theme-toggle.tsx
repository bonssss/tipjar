"use client";

import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "./use-theme";

/** Drawn with `dark:` styles rather than state, so it's already right on first paint. */
export function ThemeToggle({ className }: { className?: string }) {
  const { isDark, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Dark theme"
      title="Light or dark"
      onClick={(e) => toggleTheme(e.currentTarget)}
      className={cn(
        "relative h-9 w-16 shrink-0 cursor-pointer rounded-full border-2 border-ink bg-sun text-ink dark:border-violet dark:bg-violet",
        className
      )}
    >
      <Sun className="absolute top-1/2 right-1.5 size-4 -translate-y-1/2 dark:hidden" />
      <Moon className="absolute top-1/2 left-1.5 hidden size-4 -translate-y-1/2 dark:block" />
      <span className="absolute top-1 left-1 size-6 rounded-full bg-ink transition-transform dark:translate-x-7" />
    </button>
  );
}
