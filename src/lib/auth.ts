import { cache } from "react";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { db } from "./db";
import { getAuthSecret, isAdminEmail } from "./env";

const COOKIE_NAME = "tipjar_session";
const SESSION_SECONDS = 7 * 24 * 60 * 60;

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  username: string | null;
  avatarUrl: string | null;
  emailVerified: boolean;
  isAdmin: boolean;
}

const getKey = () => new TextEncoder().encode(getAuthSecret());

export const hashPassword = (password: string) => bcrypt.hash(password, 10);
export const verifyPassword = (password: string, hash: string) => bcrypt.compare(password, hash);

export async function startSession(user: { id: string; tokenVersion: number }): Promise<void> {
  const token = await new SignJWT({ userId: user.id, tv: user.tokenVersion })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_SECONDS}s`)
    .sign(getKey());

  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  (await cookies()).delete(COOKIE_NAME);
}

/** Cached per request, so layouts and pages share one lookup. */
export const getSession = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;

  // Outside the try block: a bad AUTH_SECRET should be loud, not a silent logout
  const key = getKey();
  let userId: string;
  let version: number;
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    if (typeof payload.userId !== "string") return null;
    userId = payload.userId;
    version = typeof payload.tv === "number" ? payload.tv : 0;
  } catch {
    return null;
  }

  const user = await db.user.findUnique({ where: { id: userId }, include: { profile: true } });
  if (!user || user.tokenVersion !== version) return null;

  const emailVerified = user.emailVerifiedAt !== null;
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    username: user.profile?.username ?? null,
    avatarUrl: user.profile?.avatarUrl ?? null,
    emailVerified,
    // Verified only: otherwise anyone could register an admin address
    isAdmin: emailVerified && isAdminEmail(user.email),
  };
});

export async function requireAuth(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}

export async function requireAdmin(): Promise<SessionUser> {
  const session = await requireAuth();
  if (!session.isAdmin) notFound();
  return session;
}
