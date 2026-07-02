import { getStoredAuthToken } from "@/lib/auth";
import { getApiUrl } from "@/lib/api";

export type Expense = {
  id: string;
  amount: number;
  category: string;
  date: string;
  paymentMethod: string;
  notes: string;
  createdAt?: string;
  updatedAt?: string;
};

export type Budget = {
  id: string;
  category: string;
  month: string;
  limit: number;
  spent?: number;
  percentUsed?: number;
  alertLevel?: "safe" | "warning" | "danger";
};

export type Income = {
  id: string;
  amount: number;
  source: string;
  date: string;
  notes: string;
  createdAt?: string;
  updatedAt?: string;
};

export type RecurringExpense = {
  id: string;
  amount: number;
  category: string;
  paymentMethod: string;
  notes: string;
  frequency: "weekly" | "biweekly" | "monthly" | "yearly";
  nextDate: string;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type DashboardSummary = {
  currentMonth: string;
  totalSpent: number;
  totalIncome: number;
  savingsRate: number;
  topCategory: { name: string; amount: number } | null;
  topPaymentMethods: Array<{ name: string; amount: number }>;
  categoryBreakdown: Array<{ name: string; amount: number }>;
  spendingTrend: Array<{ date: string; amount: number }>;
  recentExpenses: Expense[];
  budgetStatus: Array<{
    category: string;
    month: string;
    limit: number;
    spent: number;
    percentUsed: number;
    alertLevel: "safe" | "warning" | "danger";
  }>;
  suggestions: string[];
  reports: Array<{
    userId: string;
    month: string;
    totalSpent: number;
    topCategory: string;
    overbudgetCategories: string[];
    createdAt: string;
    updatedAt: string;
  }>;
};

export type MonthlyReport = {
  userId: string;
  month: string;
  totalSpent: number;
  topCategory: string;
  overbudgetCategories: string[];
  createdAt: string;
  updatedAt: string;
};

export type AdminOverview = {
  month: string;
  totalUsers: number;
  totalSpentAcrossUsers: number;
  userSpending: Array<{
    userId: string;
    email: string;
    role: "user" | "admin";
    createdAt: string;
    totalSpent: number;
    expenseCount: number;
    latestExpenseAt: string | null;
  }>;
};

async function authenticatedRequest<T>(path: string, options?: RequestInit): Promise<T> {
  const token = getStoredAuthToken();

  if (!token) {
    throw new Error("Please sign in to continue.");
  }

  const response = await fetch(getApiUrl(path), {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options?.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      typeof data.message === "string" ? data.message : "Request failed.",
    );
  }

  return data as T;
}

export async function fetchDashboardSummary(month?: string) {
  const query = month ? `?month=${month}` : "";
  return authenticatedRequest<DashboardSummary>(`/dashboard/summary${query}`);
}

export async function fetchMonthlyReports(month?: string) {
  const query = month ? `?month=${month}` : "";
  return authenticatedRequest<{ reports: MonthlyReport[] }>(`/dashboard/reports${query}`);
}

export async function fetchExpenses(queryString = "") {
  return authenticatedRequest<{ expenses: Expense[] }>(
    `/expenses${queryString ? `?${queryString}` : ""}`,
  );
}

export async function createExpense(payload: {
  amount: number;
  category: string;
  date: string;
  paymentMethod: string;
  notes: string;
}) {
  return authenticatedRequest<{ message: string; expense: Expense }>("/expenses", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateExpense(
  id: string,
  payload: {
    amount: number;
    category: string;
    date: string;
    paymentMethod: string;
    notes: string;
  },
) {
  return authenticatedRequest<{ message: string; expense: Expense }>(
    `/expenses/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
  );
}

export async function deleteExpense(id: string) {
  return authenticatedRequest<{ message: string }>(`/expenses/${id}`, {
    method: "DELETE",
  });
}

export async function fetchBudgets(month: string) {
  return authenticatedRequest<{ budgets: Budget[] }>(`/budgets?month=${month}`);
}

export async function upsertBudget(payload: {
  category: string;
  month: string;
  limit: number;
}) {
  return authenticatedRequest<{ message: string; budget: Budget }>("/budgets", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function deleteBudget(category: string, month: string) {
  return authenticatedRequest<{ message: string }>(
    `/budgets/${encodeURIComponent(category)}?month=${month}`,
    {
      method: "DELETE",
    },
  );
}

export async function fetchAdminOverview(month: string) {
  return authenticatedRequest<AdminOverview>(`/admin/overview?month=${month}`);
}

// Income API

export async function fetchIncomes(month?: string) {
  const query = month ? `?month=${month}` : "";
  return authenticatedRequest<{ incomes: Income[] }>(`/incomes${query}`);
}

export async function createIncome(payload: {
  amount: number;
  source: string;
  date: string;
  notes: string;
}) {
  return authenticatedRequest<{ message: string; income: Income }>("/incomes", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateIncome(
  id: string,
  payload: {
    amount: number;
    source: string;
    date: string;
    notes: string;
  },
) {
  return authenticatedRequest<{ message: string; income: Income }>(
    `/incomes/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
  );
}

export async function deleteIncome(id: string) {
  return authenticatedRequest<{ message: string }>(`/incomes/${id}`, {
    method: "DELETE",
  });
}

// Recurring Expenses API

export async function fetchRecurringExpenses(activeOnly?: boolean) {
  const query = activeOnly ? "?active=true" : "";
  return authenticatedRequest<{ recurringExpenses: RecurringExpense[] }>(`/recurring${query}`);
}

export async function createRecurringExpense(payload: {
  amount: number;
  category: string;
  paymentMethod: string;
  frequency: string;
  nextDate: string;
  notes: string;
}) {
  return authenticatedRequest<{ message: string; recurringExpense: RecurringExpense }>("/recurring", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function toggleRecurringExpense(id: string) {
  return authenticatedRequest<{ message: string; recurringExpense: RecurringExpense }>(
    `/recurring/${id}/toggle`,
    { method: "PATCH" },
  );
}

export async function deleteRecurringExpense(id: string) {
  return authenticatedRequest<{ message: string }>(`/recurring/${id}`, {
    method: "DELETE",
  });
}

// Export API

export async function downloadCsv(type: "expenses" | "incomes", month?: string) {
  const token = getStoredAuthToken();
  if (!token) throw new Error("Please sign in to continue.");

  const query = new URLSearchParams({ type });
  if (month) query.set("month", month);

  const response = await fetch(getApiUrl(`/export/csv?${query.toString()}`), {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || "Export failed.");
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${type}-${month || "all"}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}
