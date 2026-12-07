import type { Transaction } from './models';

export const STORAGE_KEY = 'controle-gastos:lancamentos';

function isTransaction(value: unknown): value is Transaction {
  if (typeof value !== 'object' || value === null) return false;
  const t = value as Record<string, unknown>;
  return (
    typeof t['id'] === 'string' &&
    (t['type'] === 'income' || t['type'] === 'expense') &&
    typeof t['description'] === 'string' &&
    typeof t['amount'] === 'number' &&
    t['amount'] > 0 &&
    typeof t['date'] === 'string' &&
    typeof t['category'] === 'string'
  );
}

export function loadTransactions(storage: Storage = localStorage): Transaction[] {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const data: unknown = JSON.parse(raw);
    return Array.isArray(data) ? data.filter(isTransaction) : [];
  } catch {
    return [];
  }
}

export function saveTransactions(transactions: Transaction[], storage: Storage = localStorage): void {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch {
    // Sem espaço ou modo privado: o app continua funcionando só em memória.
  }
}

export function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
