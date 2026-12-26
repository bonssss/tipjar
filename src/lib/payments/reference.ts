import { randomBytes } from "node:crypto";

const ALPHABET = "ABCDEFGHJKMNPQRSTVWXYZ0123456789"; // 32 characters

/** 19 characters (Chapa allows 20) carrying 80 random bits, so receipts can't be guessed. */
export function createReference(): string {
  return "TJ-" + Array.from(randomBytes(16), (b) => ALPHABET[b % 32]).join("");
}
