"use client";

import { type FormEvent, useEffect, useState } from "react";
import {
  createRecurringExpense,
  deleteRecurringExpense,
  fetchRecurringExpenses,
  toggleRecurringExpense,
  type RecurringExpense,
} from "@/lib/finance";

const categories = ["Food", "Rent", "Shopping", "Travel", "Bills", "Health", "Entertainment", "Savings", "Other"];
const paymentMethods = ["UPI", "Credit Card", "Debit Card", "Cash", "Net Banking"];
const frequencies = [
  { value: "weekly", label: "Weekly" },
  { value: "biweekly", label: "Bi-weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
];

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export default function RecurringPanel() {
  const [items, setItems] = useState<RecurringExpense[]>([]);
  const [form, setForm] = useState({ amount: "", category: categories[0], paymentMethod: paymentMethods[0], frequency: "monthly", nextDate: "", notes: "" });
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchRecurringExpenses().then((data) => setItems(data.recurringExpenses)).catch(() => {});
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage("");
    setIsSaving(true);
    try {
      await createRecurringExpense({
        amount: Number(form.amount),
        category: form.category,
        paymentMethod: form.paymentMethod,
        frequency: form.frequency,
        nextDate: form.nextDate,
        notes: form.notes,
      });
      setForm({ amount: "", category: categories[0], paymentMethod: paymentMethods[0], frequency: "monthly", nextDate: "", notes: "" });
      setMessage("Recurring expense created.");
      const data = await fetchRecurringExpenses();
      setItems(data.recurringExpenses);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to save.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggle = async (id: string) => {
    await toggleRecurringExpense(id);
    const data = await fetchRecurringExpenses();
    setItems(data.recurringExpenses);
  };

  const handleDelete = async (id: string) => {
    await deleteRecurringExpense(id);
    const data = await fetchRecurringExpenses();
    setItems(data.recurringExpenses);
  };

  return (
    <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <article className="rounded-[28px] bg-transparent p-6">
        <h2 className="text-xl font-semibold">New Recurring Expense</h2>
        <p className="mt-1 text-sm text-[var(--auth-muted)]">Set up bills and subscriptions that repeat automatically.</p>
        <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
          <input type="number" min="0" step="0.01" placeholder="Amount" value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))} className="auth-input" required />
          <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className="auth-input">
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={form.paymentMethod} onChange={(e) => setForm((f) => ({ ...f, paymentMethod: e.target.value }))} className="auth-input">
            {paymentMethods.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
          <select value={form.frequency} onChange={(e) => setForm((f) => ({ ...f, frequency: e.target.value }))} className="auth-input">
            {frequencies.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>
          <input type="date" value={form.nextDate} onChange={(e) => setForm((f) => ({ ...f, nextDate: e.target.value }))} className="auth-input" required />
          <textarea placeholder="Notes" value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} className="auth-input min-h-20 resize-none py-3" />
          {message ? <p className="rounded-2xl border border-[var(--auth-border)] bg-[var(--auth-surface)] px-4 py-3 text-sm">{message}</p> : null}
          <button type="submit" className="auth-primary-button" disabled={isSaving}>{isSaving ? "Saving..." : "Create Recurring"}</button>
        </form>
      </article>

      <article className="rounded-[28px] bg-transparent p-6">
        <h2 className="text-xl font-semibold">Your Recurring Expenses</h2>
        <p className="mt-1 text-sm text-[var(--auth-muted)]">Active and paused recurring items.</p>
        <div className="mt-5 space-y-3">
          {items.map((item) => (
            <div key={item.id} className="flex items-center justify-between rounded-2xl border border-[var(--auth-border)] bg-[var(--auth-surface)] px-4 py-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold">{item.category} · {item.frequency}</p>
                <p className="text-xs text-[var(--auth-muted)]">{formatCurrency(item.amount)} · Next: {formatDate(item.nextDate)}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggle(item.id)}
                  className={`text-xs font-semibold px-3 py-1 rounded-full ${item.active ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"}`}
                >
                  {item.active ? "Active" : "Paused"}
                </button>
                <button type="button" onClick={() => handleDelete(item.id)} className="text-xs text-red-500 hover:text-red-700">Delete</button>
              </div>
            </div>
          ))}
          {!items.length ? <p className="text-sm text-[var(--auth-muted)] text-center py-8">No recurring expenses yet.</p> : null}
        </div>
      </article>
    </section>
  );
}
