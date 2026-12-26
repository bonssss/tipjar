import { getAppUrl } from "./env";

interface Email {
  to: string;
  subject: string;
  text: string;
}

/** Sends through Resend. Never throws: a failed email must not undo a payment. */
export async function sendEmail({ to, subject, text }: Email): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (!key || !from) {
    if (process.env.NODE_ENV === "production") {
      console.error("Email not sent: RESEND_API_KEY and EMAIL_FROM are not set");
    } else {
      console.log(`\n[email to ${to}] ${subject}\n${text}\n`);
    }
    return false;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject, text }),
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) console.error("Email provider rejected the message:", res.status);
    return res.ok;
  } catch (err) {
    console.error("Email failed:", err instanceof Error ? err.message : err);
    return false;
  }
}

export function sendVerificationEmail(to: string, token: string) {
  return sendEmail({
    to,
    subject: "Confirm your email for Tiply",
    text: `Confirm this is your email address:\n${getAppUrl()}/verify-email?token=${token}\n\nThe link works for 24 hours. If you didn't sign up for Tiply, ignore this email.`,
  });
}

export function sendPasswordResetEmail(to: string, token: string) {
  return sendEmail({
    to,
    subject: "Reset your Tiply password",
    text: `Choose a new password:\n${getAppUrl()}/reset-password?token=${token}\n\nThe link works once, for one hour. If you didn't ask for this, ignore this email and your password stays the same.`,
  });
}
