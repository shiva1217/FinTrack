import { z } from "zod";

const categories = ["Food", "Rent", "Shopping", "Travel", "Bills", "Health", "Entertainment", "Savings", "Other"];
const paymentMethods = ["UPI", "Credit Card", "Debit Card", "Cash", "Net Banking"];

export const createRecurringSchema = z.object({
  amount: z.number().positive("Amount must be a valid positive number."),
  category: z.enum(categories, { errorMap: () => ({ message: `Category must be one of: ${categories.join(", ")}` }) }),
  paymentMethod: z.enum(paymentMethods, { errorMap: () => ({ message: `Payment method must be one of: ${paymentMethods.join(", ")}` }) }),
  frequency: z.enum(["weekly", "biweekly", "monthly", "yearly"], { errorMap: () => ({ message: "Frequency must be weekly, biweekly, monthly, or yearly." }) }),
  nextDate: z.string().min(1, "Next date is required.").refine(
    (val) => !Number.isNaN(new Date(val).getTime()),
    "Next date must be a valid date.",
  ),
  notes: z.string().max(1000).optional().default(""),
});

export const updateRecurringSchema = createRecurringSchema.partial();
