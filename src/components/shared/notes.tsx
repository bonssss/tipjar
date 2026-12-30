import { cn } from "@/lib/utils";

/** Bigger tips get a different note, like real money. */
export function noteColor(amount: number) {
  if (amount < 100) return "#ffc21a";
  if (amount < 200) return "#2fc9b0";
  if (amount < 500) return "#b79bff";
  return "#d4f25a";
}

const SLOTS = [25, 50, 100, 100, 200, 200, 200, 500, 500, 500];

/** Progress as ten banknotes laid in a row. The last one can be partly laid down. */
export function NoteStrip({ value, max, label, className }: { value: number; max: number; label: string; className?: string }) {
  const share = max > 0 ? Math.min(Math.max(value / max, 0), 1) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.floor(share * 100)}
      className={cn("grid grid-cols-10 gap-1", className)}
    >
      {SLOTS.map((amount, i) => (
        <span key={i} className="relative h-9 overflow-hidden rounded-[3px] bg-ink/15 dark:bg-white/12">
          <span
            className="absolute inset-y-0 left-0 block overflow-hidden"
            style={{ width: `${Math.min(Math.max(share * 10 - i, 0), 1) * 100}%` }}
          >
            <span className="block h-full" style={{ backgroundColor: noteColor(amount) }}>
              <span className="absolute top-1/2 left-1/2 size-3 -translate-1/2 rounded-full border-2 border-ink/45" />
            </span>
          </span>
        </span>
      ))}
    </div>
  );
}
