import { z } from "zod";

export const retirementAccountSchema = z.object({
  name: z.string().min(1),
  type: z.enum(["EPF", "PPF", "NPS"]),
  currentBalance: z.number().min(0),
  monthlyContribution: z.number().min(0).optional().nullable(),
  annualContribution: z.number().min(0).optional().nullable(),
  lastUpdated: z.coerce.date(),
});
