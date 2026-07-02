import { z } from "zod";

const categories = ["Food", "Rent", "Shopping", "Travel", "Bills", "Health", "Entertainment", "Savings", "Other"];

export const upsertBudgetSchema = z.object({
  category: z.enum(categories, { errorMap: () => ({ message: `Category must be one of: ${categories.join(", ")}` }) }),
  month: z.string().regex(/^\d{4}-\d{2}$/, "Month must be in YYYY-MM format."),
  limit: z.number().positive("Limit must be a positive number."),
});
