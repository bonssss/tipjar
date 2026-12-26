import { headers } from "next/headers";
import { db } from "./db";

/**
 * Fixed-window limiter kept in Postgres, so it also holds across serverless
 * instances. Returns true while the caller is within the limit.
 */
export async function allowRequest(key: string, limit: number, windowSeconds: number) {
  const resetAt = new Date(Date.now() + windowSeconds * 1000);
  const rows = await db.$queryRaw<{ count: number }[]>`
    INSERT INTO "rate_limits" ("key", "count", "resetAt")
    VALUES (${key}, 1, ${resetAt})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "rate_limits"."resetAt" < ${new Date()} THEN 1 ELSE "rate_limits"."count" + 1 END,
      "resetAt" = CASE WHEN "rate_limits"."resetAt" < ${new Date()} THEN ${resetAt} ELSE "rate_limits"."resetAt" END
    RETURNING "count"
  `;

  // Occasionally clear out expired windows
  if (Math.random() < 0.01) {
    await db.rateLimit.deleteMany({ where: { resetAt: { lt: new Date() } } });
  }

  return Number(rows[0]?.count ?? 1) <= limit;
}

export async function getClientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

export const TOO_MANY = "Too many attempts. Wait a few minutes, then try again.";
