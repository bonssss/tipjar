"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/** A full-width row: text on the left, switch on the right. */
export function SwitchRow({
  label,
  hint,
  checked,
  onCheckedChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  const id = React.useId();
  return (
    <div className="flex items-center justify-between gap-6 py-3">
      <div>
        <label htmlFor={id} className="cursor-pointer font-semibold">
          {label}
        </label>
        {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
      </div>
      <button
        type="button"
        role="switch"
        id={id}
        aria-checked={checked}
        onClick={() => onCheckedChange(!checked)}
        className={cn(
          "inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors",
          checked ? "bg-primary" : "bg-input"
        )}
      >
        <span className={cn("size-5 rounded-full bg-card transition-transform", checked && "translate-x-5")} />
      </button>
    </div>
  );
}
