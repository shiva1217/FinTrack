"use client";

import { type FormEvent, useEffect, useState } from "react";
import { createIncome, deleteIncome, fetchIncomes, type Income } from "@/lib/finance";

const incomeSources = ["Salary", "Freelance", "Investment", "Business", "Rental", "Gift", "Refund", "Other"];

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

type IncomePanelProps = {
  selectedMonth: string;
  onIncomeChange: () => void;
};

export default function IncomePanel({ selectedMonth, onIncomeChange }: IncomePanelProps) {
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [form, setForm] = useState({ amount: "", source: incomeSources[0], date: "", notes: "" });
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchIncomes(selectedMonth)
      .then((data) => setIncomes(data.incomes))
      .catch(() => {});
  }, [selectedMonth]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage("");
    setIsSaving(true);
    try {
      await createIncome({
        amount: Number(form.amount),
        source: form.source,
        date: form.date,
        notes: form.notes,
      });
      setForm({ amount: "", source: incomeSources[0], date: "", notes: "" });
      setMessage("Income added successfully.");
      const data = await fetchIncomes(selectedMonth);
      setIncomes(data.incomes);
      onIncomeChange();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to save income.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (income: Income) => {
    try {
      await deleteIncome(income.id);
      const data = await fetchIncomes(selectedMonth);
      setIncomes(data.incomes);
      onIncomeChange();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to delete income.");
    }
  };

  return (
    <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <article className="rounded-[28px] bg-transparent p-6">
        <h2 className="text-xl font-semibold">Add Income</h2>
        <p className="mt-1 text-sm text-[var(--auth-muted)]">Record your earnings for {selectedMonth}.</p>
        <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
          <input
            type="number" min="0" step="0.01" placeholder="Amount"
            value={form.amount}
            onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
            className="auth-input" required
          />
          <select
            value={form.source}
            onChange={(e) => setForm((f) => ({ ...f, source: e.target.value }))}
            className="auth-input"
          >
            {incomeSources.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
            className="auth-input" required
          />
          <textarea
            placeholder="Notes (optional)"
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            className="auth-input min-h-20 resize-none py-3"
          />
          {message ? <p className="rounded-2xl border border-[var(--auth-border)] bg-[var(--auth-surface)] px-4 py-3 text-sm">{message}</p> : null}
          <button type="submit" className="auth-primary-button" disabled={isSaving}>
            {isSaving ? "Saving..." : "Add Income"}
          </button>
        </form>
      </article>

      <article className="rounded-[28px] bg-transparent p-6">
        <h2 className="text-xl font-semibold">Income History</h2>
        <p className="mt-1 text-sm text-[var(--auth-muted)]">Your recorded earnings.</p>
        <div className="mt-5 space-y-3">
          {incomes.map((income) => (
            <div key={income.id} className="flex items-center justify-between rounded-2xl border border-[var(--auth-border)] bg-[var(--auth-surface)] px-4 py-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold">{income.source}</p>
                <p className="text-xs text-[var(--auth-muted)]">{formatDate(income.date)}{income.notes ? ` · ${income.notes}` : ""}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-sm font-semibold text-emerald-600">{formatCurrency(income.amount)}</span>
                <button type="button" onClick={() => handleDelete(income)} className="text-xs text-red-500 hover:text-red-700">Delete</button>
              </div>
            </div>
          ))}
          {!incomes.length ? <p className="text-sm text-[var(--auth-muted)] text-center py-8">No income recorded yet.</p> : null}
        </div>
      </article>
    </section>
  );
}
