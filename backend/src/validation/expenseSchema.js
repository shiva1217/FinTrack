import { z } from "zod";

const categories = ["Food", "Rent", "Shopping", "Travel", "Bills", "Health", "Entertainment", "Savings", "Other"];
const paymentMethods = ["UPI", "Credit Card", "Debit Card", "Cash", "Net Banking"];

export const createExpenseSchema = z.object({
  amount: z.number().positive("Amount must be a valid positive number."),
  category: z.enum(categories, { errorMap: () => ({ message: `Category must be one of: ${categories.join(", ")}` }) }),
  date: z.string().min(1, "Date is required.").refine(
    (val) => !Number.isNaN(new Date(val).getTime()),
    "Date must be a valid date.",
  ),
  paymentMethod: z.enum(paymentMethods, { errorMap: () => ({ message: `Payment method must be one of: ${paymentMethods.join(", ")}` }) }),
  notes: z.string().max(1000).optional().default(""),
});

export const updateExpenseSchema = createExpenseSchema;
