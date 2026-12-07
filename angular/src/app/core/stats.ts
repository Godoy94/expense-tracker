import { addMonths, monthKey } from './format';
import type { Filters, Transaction } from './models';

export interface Summary {
  income: number;
  expense: number;
  balance: number;
}

const round = (value: number) => Math.round(value * 100) / 100;

export function summarize(transactions: Transaction[]): Summary {
  let income = 0;
  let expense = 0;
  for (const t of transactions) {
    if (t.type === 'income') income += t.amount;
    else expense += t.amount;
  }
  return { income: round(income), expense: round(expense), balance: round(income - expense) };
}

export function sortByDateDesc(transactions: Transaction[]): Transaction[] {
  return [...transactions].sort((a, b) => b.date.localeCompare(a.date));
}

export function filterTransactions(transactions: Transaction[], filters: Filters): Transaction[] {
  return sortByDateDesc(
    transactions.filter(
      (t) =>
        (filters.month === 'all' || monthKey(t.date) === filters.month) &&
        (filters.category === 'all' || t.category === filters.category),
    ),
  );
}

/** Meses que têm lançamentos, sempre incluindo o mês atual, do mais novo para o mais antigo. */
export function availableMonths(transactions: Transaction[], currentMonth: string): string[] {
  const months = new Set(transactions.map((t) => monthKey(t.date)));
  months.add(currentMonth);
  return [...months].sort((a, b) => b.localeCompare(a));
}

export interface CategoryTotal {
  category: string;
  total: number;
  percent: number;
}

export function expensesByCategory(transactions: Transaction[]): CategoryTotal[] {
  const totals = new Map<string, number>();
  for (const t of transactions) {
    if (t.type !== 'expense') continue;
    totals.set(t.category, (totals.get(t.category) ?? 0) + t.amount);
  }
  const sum = [...totals.values()].reduce((acc, value) => acc + value, 0);
  return [...totals.entries()]
    .map(([category, total]) => ({
      category,
      total: round(total),
      percent: sum === 0 ? 0 : Math.round((total / sum) * 100),
    }))
    .sort((a, b) => b.total - a.total);
}

export interface MonthTotal {
  month: string;
  income: number;
  expense: number;
}

/** Entradas e saídas dos `count` meses que terminam em `endMonth`, em ordem cronológica. */
export function monthlyTotals(
  transactions: Transaction[],
  endMonth: string,
  count = 6,
): MonthTotal[] {
  const months = Array.from({ length: count }, (_, i) => addMonths(endMonth, i - count + 1));
  return months.map((month) => {
    const summary = summarize(transactions.filter((t) => monthKey(t.date) === month));
    return { month, income: summary.income, expense: summary.expense };
  });
}
