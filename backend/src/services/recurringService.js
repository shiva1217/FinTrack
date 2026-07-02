import { RecurringExpense } from "../models/RecurringExpense.js";
import { Expense } from "../models/Expense.js";

function advanceDate(date, frequency) {
  const next = new Date(date);
  switch (frequency) {
    case "weekly":    next.setDate(next.getDate() + 7); break;
    case "biweekly":  next.setDate(next.getDate() + 14); break;
    case "monthly":   next.setMonth(next.getMonth() + 1); break;
    case "yearly":    next.setFullYear(next.getFullYear() + 1); break;
  }
  return next;
}

export async function processRecurringExpenses() {
  const now = new Date();
  const dueItems = await RecurringExpense.find({
    active: true,
    nextDate: { $lte: now },
  });

  let processed = 0;

  for (const item of dueItems) {
    await Expense.create({
      userId: item.userId,
      amount: item.amount,
      category: item.category,
      date: item.nextDate,
      paymentMethod: item.paymentMethod,
      notes: item.notes ? `[Auto] ${item.notes}` : "[Auto] Recurring",
    });

    item.nextDate = advanceDate(item.nextDate, item.frequency);
    await item.save();
    processed++;
  }

  return processed;
}
