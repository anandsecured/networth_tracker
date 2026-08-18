import { z } from "zod";

export const mutualFundTransactionSchema = z
  .object({
    date: z.coerce.date(),
    assetId: z.string().min(1),
    transactionType: z.enum(["BUY", "SELL", "DIVIDEND"]),
    platform: z.string().min(1),
    amount: z.number().positive(),
    units: z.number().nonnegative(),
    nav: z.number().positive().nullable(),
    notes: z.string().max(500).optional(),
  })
  .superRefine((value, ctx) => {
    if (value.transactionType === "BUY") {
      if (value.units <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["units"],
          message: "Units must be greater than zero for BUY transactions.",
        });
      }

      if (value.nav === null || value.nav <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["nav"],
          message: "NAV must be provided and positive for BUY transactions.",
        });
      }
    }

    if (value.transactionType === "SELL" && value.units <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["units"],
        message: "Units must be greater than zero for SELL transactions.",
      });
    }
  });
