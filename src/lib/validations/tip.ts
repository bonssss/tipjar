import { z } from "zod";

export const MAX_TIP = 100_000;

// Currency and payment provider are deliberately absent: the server decides both.
export const CreateTipSchema = z.object({
  recipientUsername: z.string().min(1, "Recipient is required").toLowerCase(),
  amount: z.coerce
    .number()
    .min(1, "The smallest tip is 1")
    .max(MAX_TIP, `The largest tip is ${MAX_TIP.toLocaleString("en-US")}`)
    .transform((n) => Math.round(n * 100) / 100),
  supporterName: z.string().trim().max(60, "Name is too long").optional(),
  supporterEmail: z.string().trim().email("Check the email address").optional().or(z.literal("")),
  message: z.string().trim().max(500, "Message cannot exceed 500 characters").optional(),
  isAnonymous: z.boolean().default(false),
  goalId: z.string().optional(),
});

export const ReferenceSchema = z.string().min(1).max(64);
