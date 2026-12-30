import { createHash, randomBytes } from "node:crypto";
import { db } from "./db";

export type AuthTokenType = "RESET_PASSWORD" | "VERIFY_EMAIL";

const LIFETIME_MS: Record<AuthTokenType, number> = {
  RESET_PASSWORD: 60 * 60 * 1000,
  VERIFY_EMAIL: 24 * 60 * 60 * 1000,
};

const hash = (token: string) => createHash("sha256").update(token).digest("hex");

export async function issueAuthToken(userId: string, type: AuthTokenType): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  // A new link replaces any earlier one
  await db.$transaction([
    db.authToken.deleteMany({ where: { userId, type } }),
    db.authToken.create({
      data: { userId, type, tokenHash: hash(token), expiresAt: new Date(Date.now() + LIFETIME_MS[type]) },
    }),
  ]);
  return token;
}

/** Marks the token used and returns its owner, or null if invalid, used or expired. */
export async function consumeAuthToken(token: string, type: AuthTokenType): Promise<string | null> {
  const tokenHash = hash(token);
  const { count } = await db.authToken.updateMany({
    where: { tokenHash, type, usedAt: null, expiresAt: { gt: new Date() } },
    data: { usedAt: new Date() },
  });
  if (count !== 1) return null;
  const row = await db.authToken.findUnique({ where: { tokenHash }, select: { userId: true } });
  return row?.userId ?? null;
}
