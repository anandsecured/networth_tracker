import { z } from "zod";

export const goldHoldingSchema = z.object({
  description: z.string().min(1),
  form: z.enum(["COIN", "BAR", "JEWELLERY"]),
  grams: z.number().positive(),
  purity: z.number().min(0).max(1),
  purchasePrice: z.number().positive(),
  purchaseDate: z.coerce.date(),
  makingCharge: z.number().min(0).optional().nullable(),
});

export const goldPriceSchema = z.object({
  pricePerGram24K: z.number().positive(),
  priceDate: z.coerce.date(),
  source: z.string().min(1),
});
