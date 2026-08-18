import { z } from "zod";

export const stockHoldingSchema = z.object({
  symbol: z.string().min(1),
  exchange: z.enum(["NSE", "BSE"]),
  companyName: z.string().min(1),
  assetType: z.enum(["STOCK", "ETF"]),
  quantity: z.number().positive(),
  averageCost: z.number().positive(),
  notes: z.string().max(500).optional(),
});
