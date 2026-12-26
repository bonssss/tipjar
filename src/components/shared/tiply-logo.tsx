import { cn } from "@/lib/utils";

/** A face with a note on its forehead. */
export function TiplyLogo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 font-display text-2xl leading-none", className)}>
      <svg viewBox="0 0 40 40" className="size-9 shrink-0" aria-hidden="true">
        <circle cx="20" cy="21" r="18" fill="#ffc21a" />
        <path d="M9 23q4 4 8 0M23 23q4 4 8 0" fill="none" stroke="#2a0a28" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M13 29q7 3 14 0-1 7-7 7t-7-7Z" fill="#2a0a28" />
        <rect x="6" y="4" width="28" height="13" rx="1.5" transform="rotate(-7 20 10)" fill="#2fc9b0" stroke="#2a0a28" strokeWidth="2" />
        <circle cx="20" cy="10.5" r="3" fill="#2a0a28" />
      </svg>
      Tiply
    </span>
  );
}
