import { z } from "zod";
import { usernameSchema } from "./username";

/** z.url() alone also accepts javascript: and data: addresses. */
const webUrl = z
  .string()
  .url("Enter a full address, like https://example.com")
  .max(500)
  .refine((v) => /^https?:\/\//i.test(v), "Links must start with https://");

const handle = z
  .string()
  .trim()
  .max(100)
  .regex(/^@?[\w.-]*$/, "Enter just the username, not a full link")
  .optional()
  .nullable();

export const ProfileUpdateSchema = z.object({
  displayName: z.string().min(2, "Display name must be at least 2 characters").max(60),
  username: usernameSchema,
  bio: z.string().max(500, "Bio cannot exceed 500 characters").optional().nullable(),
  avatarUrl: webUrl.optional().or(z.literal("")).nullable(),
  location: z.string().max(100).optional().nullable(),
  website: webUrl.optional().or(z.literal("")).nullable(),
  github: handle,
  linkedin: handle,
  twitter: handle,
});

export type ProfileUpdateInput = z.infer<typeof ProfileUpdateSchema>;

export const TipSettingsSchema = z.object({
  currency: z.enum(["ETB", "USD"]),
  customTipMessage: z.string().max(300, "Message cannot exceed 300 characters").optional().nullable(),
  suggestedAmounts: z
    .array(z.number().min(1, "Amounts must be at least 1").max(100_000, "Amounts can be at most 100,000"))
    .min(1, "Add at least one amount")
    .max(6, "Use up to 6 amounts"),
  allowAnonymous: z.boolean().default(true),
  showSupporterWall: z.boolean().default(true),
});

export type TipSettingsInput = z.infer<typeof TipSettingsSchema>;

export const SocialLinkSchema = z.object({
  platform: z.string().min(2).max(50),
  url: webUrl,
  label: z.string().max(50).optional().nullable(),
});

export type SocialLinkInput = z.infer<typeof SocialLinkSchema>;

export const PAYOUT_METHODS = ["Telebirr", "CBE Birr", "CBE account", "Awash Bank", "Bank of Abyssinia", "Dashen Bank"] as const;

export const PayoutAccountSchema = z.object({
  method: z.enum(PAYOUT_METHODS),
  accountName: z.string().trim().min(2, "Enter the name on the account").max(80),
  accountNumber: z.string().trim().regex(/^\d{9,20}$/, "Enter digits only, 9 to 20 of them"),
});

export const NotificationSchema = z.object({ notifyTips: z.boolean(), notifyGoals: z.boolean() });
