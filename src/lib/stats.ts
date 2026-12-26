import { formatDate } from "./utils";

const DAY = 24 * 60 * 60 * 1000;
const ADDIS_OFFSET = 3 * 60 * 60 * 1000; // UTC+3 all year

/** Calendar day in Addis Ababa, as YYYY-MM-DD. */
export const dayKey = (d: Date) => new Date(d.getTime() + ADDIS_OFFSET).toISOString().slice(0, 10);

/** Midnight in Addis Ababa, `days - 1` days ago, so the range includes today. */
export function rangeStart(days: number, now = new Date()): Date {
  const midnight = Date.parse(`${dayKey(now)}T00:00:00Z`) - ADDIS_OFFSET;
  return new Date(midnight - (days - 1) * DAY);
}

export interface Bucket {
  label: string;
  amount: number;
  count: number;
}

export function dailyBuckets(tips: { amount: number; createdAt: Date }[], days: number, now = new Date()): Bucket[] {
  const start = rangeStart(days, now).getTime();
  const buckets = Array.from({ length: days }, (_, i) => {
    const key = dayKey(new Date(start + i * DAY));
    return { key, label: formatDate(`${key}T12:00:00Z`).replace(/, \d{4}$/, ""), amount: 0, count: 0 };
  });
  const byKey = new Map(buckets.map((b) => [b.key, b]));
  for (const t of tips) {
    const b = byKey.get(dayKey(t.createdAt));
    if (b) {
      b.amount += t.amount;
      b.count += 1;
    }
  }
  return buckets.map(({ label, amount, count }) => ({ label, amount, count }));
}

/** Last `months` calendar months, including months with no tips. */
export function monthlyBuckets(tips: { amount: number; createdAt: Date }[], months: number, now = new Date()): Bucket[] {
  const [y, m] = dayKey(now).split("-").map(Number);
  return Array.from({ length: months }, (_, i) => {
    const d = new Date(Date.UTC(y, m - 1 - (months - 1 - i), 1));
    const key = d.toISOString().slice(0, 7);
    const inMonth = tips.filter((t) => dayKey(t.createdAt).startsWith(key));
    return {
      label: d.toLocaleString("en-US", { month: "short", year: "2-digit", timeZone: "UTC" }),
      amount: inMonth.reduce((s, t) => s + t.amount, 0),
      count: inMonth.length,
    };
  });
}

/** Null when there is nothing to compare against. */
export function percentChange(current: number, previous: number): number | null {
  return previous > 0 ? Math.round(((current - previous) / previous) * 100) : null;
}
