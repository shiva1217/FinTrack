import mongoose from "mongoose";
import { RecurringExpense } from "../models/RecurringExpense.js";

function serializeRecurring(recurring) {
  return {
    id: recurring._id.toString(),
    amount: recurring.amount,
    category: recurring.category,
    paymentMethod: recurring.paymentMethod,
    notes: recurring.notes || "",
    frequency: recurring.frequency,
    nextDate: recurring.nextDate,
    active: recurring.active,
    createdAt: recurring.createdAt,
    updatedAt: recurring.updatedAt,
  };
}

export async function listRecurring(request, response) {
  const filter = { userId: request.user._id };
  if (request.query.active !== undefined) {
    filter.active = request.query.active === "true";
  }
  const items = await RecurringExpense.find(filter).sort({ nextDate: 1 });
  return response.json({ recurringExpenses: items.map(serializeRecurring) });
}

export async function createRecurring(request, response) {
  const payload = request.validatedBody;
  const item = await RecurringExpense.create({
    userId: request.user._id,
    amount: payload.amount,
    category: payload.category,
    paymentMethod: payload.paymentMethod,
    notes: payload.notes || "",
    frequency: payload.frequency,
    nextDate: new Date(payload.nextDate),
  });

  return response.status(201).json({
    message: "Recurring expense created successfully.",
    recurringExpense: serializeRecurring(item),
  });
}

export async function updateRecurring(request, response) {
  const itemId = request.params.id;
  if (!mongoose.isValidObjectId(itemId)) {
    return response.status(400).json({ message: "Invalid id." });
  }

  const updates = {};
  const body = request.body;
  if (body.amount !== undefined) updates.amount = body.amount;
  if (body.category !== undefined) updates.category = body.category;
  if (body.paymentMethod !== undefined) updates.paymentMethod = body.paymentMethod;
  if (body.frequency !== undefined) updates.frequency = body.frequency;
  if (body.nextDate !== undefined) updates.nextDate = new Date(body.nextDate);
  if (body.notes !== undefined) updates.notes = body.notes;
  if (body.active !== undefined) updates.active = body.active;

  const item = await RecurringExpense.findOneAndUpdate(
    { _id: itemId, userId: request.user._id },
    updates,
    { new: true },
  );

  if (!item) {
    return response.status(404).json({ message: "Recurring expense not found." });
  }

  return response.json({
    message: "Recurring expense updated successfully.",
    recurringExpense: serializeRecurring(item),
  });
}

export async function deleteRecurring(request, response) {
  const itemId = request.params.id;
  if (!mongoose.isValidObjectId(itemId)) {
    return response.status(400).json({ message: "Invalid id." });
  }

  const item = await RecurringExpense.findOneAndDelete({ _id: itemId, userId: request.user._id });
  if (!item) {
    return response.status(404).json({ message: "Recurring expense not found." });
  }

  return response.json({ message: "Recurring expense deleted successfully." });
}

export async function toggleRecurring(request, response) {
  const itemId = request.params.id;
  if (!mongoose.isValidObjectId(itemId)) {
    return response.status(400).json({ message: "Invalid id." });
  }

  const item = await RecurringExpense.findOne({ _id: itemId, userId: request.user._id });
  if (!item) {
    return response.status(404).json({ message: "Recurring expense not found." });
  }

  item.active = !item.active;
  await item.save();

  return response.json({
    message: item.active ? "Recurring expense activated." : "Recurring expense paused.",
    recurringExpense: serializeRecurring(item),
  });
}
