/** The value once published in the README. Anyone could sign sessions with it. */
const LEAKED_SECRETS = ["tipjar-ultra-secure-jwt-secret-key-32-chars-minimum-2026"];

export function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET?.trim();
  if (!secret || secret.length < 32) {
    throw new Error(
      "AUTH_SECRET is missing or shorter than 32 characters. Generate one with: openssl rand -base64 48"
    );
  }
  if (process.env.NODE_ENV === "production" && LEAKED_SECRETS.includes(secret)) {
    throw new Error(
      "AUTH_SECRET is the public example value. Generate a private one with: openssl rand -base64 48"
    );
  }
  return secret;
}

export function getAppUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/+$/, "");
}

/** The fake checkout can never be switched on in production. */
export function isMockPaymentsEnabled(): boolean {
  return process.env.NODE_ENV !== "production" && process.env.PAYMENTS_MOCK === "true";
}

export function isAdminEmail(email: string): boolean {
  return (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
    .includes(email.toLowerCase());
}
