import { z } from "zod";

const incomeSources = ["Salary", "Freelance", "Investment", "Business", "Rental", "Gift", "Refund", "Other"];

export const createIncomeSchema = z.object({
  amount: z.number().positive("Amount must be a valid positive number."),
  source: z.enum(incomeSources, { errorMap: () => ({ message: `Source must be one of: ${incomeSources.join(", ")}` }) }),
  date: z.string().min(1, "Date is required.").refine(
    (val) => !Number.isNaN(new Date(val).getTime()),
    "Date must be a valid date.",
  ),
  notes: z.string().max(1000).optional().default(""),
});

export const updateIncomeSchema = createIncomeSchema;
