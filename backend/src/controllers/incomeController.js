import { Income } from "../models/Income.js";
import mongoose from "mongoose";

function serializeIncome(income) {
  return {
    id: income._id.toString(),
    amount: income.amount,
    source: income.source,
    date: income.date,
    notes: income.notes || "",
    createdAt: income.createdAt,
    updatedAt: income.updatedAt,
  };
}

export async function listIncomes(request, response) {
  const filter = { userId: request.user._id };
  const month = request.query.month;

  if (month && /^\d{4}-\d{2}$/.test(month)) {
    const [yearText, monthText] = month.split("-");
    const year = Number(yearText);
    const mon = Number(monthText);
    filter.date = {
      $gte: new Date(year, mon - 1, 1),
      $lt: new Date(year, mon, 1),
    };
  }

  const incomes = await Income.find(filter).sort({ date: -1, createdAt: -1 });
  return response.json({ incomes: incomes.map(serializeIncome) });
}

export async function createIncome(request, response) {
  const payload = request.validatedBody;
  const income = await Income.create({
    userId: request.user._id,
    amount: payload.amount,
    source: payload.source,
    date: new Date(payload.date),
    notes: payload.notes || "",
  });

  return response.status(201).json({
    message: "Income added successfully.",
    income: serializeIncome(income),
  });
}

export async function updateIncome(request, response) {
  const incomeId = request.params.id;
  if (!mongoose.isValidObjectId(incomeId)) {
    return response.status(400).json({ message: "Invalid income id." });
  }

  const payload = request.validatedBody;
  const income = await Income.findOneAndUpdate(
    { _id: incomeId, userId: request.user._id },
    {
      amount: payload.amount,
      source: payload.source,
      date: new Date(payload.date),
      notes: payload.notes || "",
    },
    { new: true },
  );

  if (!income) {
    return response.status(404).json({ message: "Income not found." });
  }

  return response.json({
    message: "Income updated successfully.",
    income: serializeIncome(income),
  });
}

export async function deleteIncome(request, response) {
  const incomeId = request.params.id;
  if (!mongoose.isValidObjectId(incomeId)) {
    return response.status(400).json({ message: "Invalid income id." });
  }

  const income = await Income.findOneAndDelete({ _id: incomeId, userId: request.user._id });
  if (!income) {
    return response.status(404).json({ message: "Income not found." });
  }

  return response.json({ message: "Income deleted successfully." });
}
