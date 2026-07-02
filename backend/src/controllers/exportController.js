import { Expense } from "../models/Expense.js";
import { Income } from "../models/Income.js";

export async function exportCsv(request, response) {
  const userId = request.user._id;
  const type = request.query.type || "expenses";
  const month = request.query.month;

  let data;
  let headers;
  let rows;

  if (type === "expenses") {
    const filter = { userId };
    if (month && /^\d{4}-\d{2}$/.test(month)) {
      const [y, m] = month.split("-").map(Number);
      filter.date = { $gte: new Date(y, m - 1, 1), $lt: new Date(y, m, 1) };
    }
    data = await Expense.find(filter).sort({ date: -1 }).lean();
    headers = ["Date", "Category", "Amount", "Payment Method", "Notes"];
    rows = data.map((e) => [
      new Date(e.date).toISOString().slice(0, 10),
      e.category,
      e.amount,
      e.paymentMethod,
      `"${(e.notes || "").replace(/"/g, '""')}"`,
    ]);
  } else if (type === "incomes") {
    const filter = { userId };
    if (month && /^\d{4}-\d{2}$/.test(month)) {
      const [y, m] = month.split("-").map(Number);
      filter.date = { $gte: new Date(y, m - 1, 1), $lt: new Date(y, m, 1) };
    }
    data = await Income.find(filter).sort({ date: -1 }).lean();
    headers = ["Date", "Source", "Amount", "Notes"];
    rows = data.map((i) => [
      new Date(i.date).toISOString().slice(0, 10),
      i.source,
      i.amount,
      `"${(i.notes || "").replace(/"/g, '""')}"`,
    ]);
  } else {
    return response.status(400).json({ message: "Invalid export type. Use 'expenses' or 'incomes'." });
  }

  const csvContent = [
    headers.join(","),
    ...rows.map((row) => row.join(",")),
  ].join("\n");

  response.setHeader("Content-Type", "text/csv");
  response.setHeader("Content-Disposition", `attachment; filename="${type}-${month || "all"}.csv"`);
  return response.send(csvContent);
}
