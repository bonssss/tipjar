import { z } from "zod";

// Taken by routes under /tip, or easy to use for impersonation
const RESERVED = new Set(["callback", "checkout", "admin", "tiply", "support", "help", "api", "official"]);

export const usernameSchema = z
  .string()
  .min(3, "Username must be at least 3 characters")
  .max(30, "Username must be at most 30 characters")
  .regex(/^[a-zA-Z0-9_-]+$/, "Username can only contain letters, numbers, hyphens, and underscores")
  .toLowerCase()
  .refine((v) => !RESERVED.has(v), "That username is reserved. Choose another.");
