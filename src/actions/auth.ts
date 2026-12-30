"use server";

import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import {
  ChangePasswordSchema,
  LoginSchema,
  RegisterSchema,
  ResetPasswordSchema,
} from "@/lib/validations/auth";
import {
  clearSessionCookie,
  hashPassword,
  requireAuth,
  startSession,
  verifyPassword,
} from "@/lib/auth";
import { sendPasswordResetEmail, sendVerificationEmail } from "@/lib/email";
import { allowRequest, getClientIp, TOO_MANY } from "@/lib/rate-limit";
import { consumeAuthToken, issueAuthToken } from "@/lib/tokens";

type Result = { success: boolean; error?: string; message?: string };

const fail = (error: string): Result => ({ success: false, error });

// Compared against when the account doesn't exist, so both cases take equally long
const DUMMY_HASH = "$2b$10$WXGsehojniDTG30qnCuZkearGVbfXXNNr4.AGOgzNaM23UBBjkXwS";

export async function registerAction(formData: unknown): Promise<Result> {
  const validated = RegisterSchema.safeParse(formData);
  if (!validated.success) return fail(validated.error.issues[0].message);
  const { name, username, email, password } = validated.data;

  try {
    if (!(await allowRequest(`register:${await getClientIp()}`, 10, 3600))) return fail(TOO_MANY);

    const user = await db.user.create({
      data: {
        email,
        passwordHash: await hashPassword(password),
        name,
        profile: { create: { username, displayName: name } },
      },
    });
    await startSession(user);
    await sendVerificationEmail(email, await issueAuthToken(user.id, "VERIFY_EMAIL"));
    return { success: true };
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return fail(
        String(err.meta?.target).includes("username")
          ? "That username is taken. Choose another."
          : "An account with this email already exists. Sign in instead."
      );
    }
    console.error("Registration error:", err);
    return fail("We couldn't create your account. Try again.");
  }
}

export async function loginAction(formData: unknown): Promise<Result> {
  const validated = LoginSchema.safeParse(formData);
  if (!validated.success) return fail(validated.error.issues[0].message);
  const { email, password } = validated.data;

  try {
    const ip = await getClientIp();
    const [ipOk, accountOk] = await Promise.all([
      allowRequest(`login:${ip}`, 30, 900),
      allowRequest(`login:${ip}:${email}`, 8, 900),
    ]);
    if (!ipOk || !accountOk) return fail(TOO_MANY);

    const user = await db.user.findUnique({ where: { email } });
    const matches = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !matches) return fail("That email and password don't match.");

    await startSession(user);
    return { success: true };
  } catch (err) {
    console.error("Login error:", err);
    return fail("We couldn't sign you in. Try again.");
  }
}

export async function logoutAction() {
  await clearSessionCookie();
  redirect("/login");
}

export async function changePasswordAction(formData: unknown): Promise<Result> {
  const session = await requireAuth();
  const validated = ChangePasswordSchema.safeParse(formData);
  if (!validated.success) return fail(validated.error.issues[0].message);

  if (!(await allowRequest(`password:${session.id}`, 8, 900))) return fail(TOO_MANY);
  const user = await db.user.findUniqueOrThrow({ where: { id: session.id } });
  if (!(await verifyPassword(validated.data.currentPassword, user.passwordHash))) {
    return fail("Your current password is incorrect.");
  }

  const updated = await db.user.update({
    where: { id: user.id },
    data: {
      passwordHash: await hashPassword(validated.data.newPassword),
      tokenVersion: { increment: 1 },
    },
  });
  // Every other device is signed out; keep this one signed in
  await startSession(updated);
  return { success: true, message: "Password changed. Other devices have been signed out." };
}

export async function requestPasswordResetAction(email: unknown): Promise<Result> {
  const parsed = LoginSchema.shape.email.safeParse(email);
  if (!parsed.success) return fail(parsed.error.issues[0].message);

  if (!(await allowRequest(`reset:${await getClientIp()}`, 5, 3600))) return fail(TOO_MANY);
  const user = await db.user.findUnique({ where: { email: parsed.data } });
  if (user) await sendPasswordResetEmail(user.email, await issueAuthToken(user.id, "RESET_PASSWORD"));
  // The same answer either way, so this can't be used to find accounts
  return { success: true, message: "If that email has an account, a reset link is on its way." };
}

export async function resetPasswordAction(data: unknown): Promise<Result> {
  const validated = ResetPasswordSchema.safeParse(data);
  if (!validated.success) return fail(validated.error.issues[0].message);

  const userId = await consumeAuthToken(validated.data.token, "RESET_PASSWORD");
  if (!userId) return fail("This link has expired or was already used. Request a new one.");

  await db.user.update({
    where: { id: userId },
    data: {
      passwordHash: await hashPassword(validated.data.password),
      tokenVersion: { increment: 1 },
    },
  });
  return { success: true, message: "Password changed. You can sign in now." };
}

export async function verifyEmailAction(token: unknown): Promise<Result> {
  const userId = typeof token === "string" ? await consumeAuthToken(token, "VERIFY_EMAIL") : null;
  if (!userId) return fail("This link has expired or was already used. Send a new one from Settings.");
  await db.user.update({ where: { id: userId }, data: { emailVerifiedAt: new Date() } });
  return { success: true, message: "Email confirmed." };
}

export async function resendVerificationAction(): Promise<Result> {
  const session = await requireAuth();
  if (session.emailVerified) return { success: true, message: "Your email is already confirmed." };
  if (!(await allowRequest(`verify:${session.id}`, 3, 3600))) return fail(TOO_MANY);
  await sendVerificationEmail(session.email, await issueAuthToken(session.id, "VERIFY_EMAIL"));
  return { success: true, message: `Confirmation link sent to ${session.email}.` };
}

export async function deleteAccountAction(password: unknown): Promise<Result> {
  const session = await requireAuth();
  if (!(await allowRequest(`password:${session.id}`, 8, 900))) return fail(TOO_MANY);

  const user = await db.user.findUniqueOrThrow({ where: { id: session.id } });
  if (typeof password !== "string" || !(await verifyPassword(password, user.passwordHash))) {
    return fail("That password is incorrect.");
  }
  const waiting = await db.payout.count({ where: { userId: user.id, status: "REQUESTED" } });
  if (waiting > 0) return fail("You have a payout in progress. Wait for it to finish before deleting.");

  await db.user.delete({ where: { id: user.id } });
  await clearSessionCookie();
  return { success: true };
}
