export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  type: TransactionType;
  description: string;
  /** Valor sempre positivo, em reais. O tipo define se soma ou subtrai. */
  amount: number;
  /** Data no formato AAAA-MM-DD. */
  date: string;
  category: string;
}

export interface TransactionDraft {
  type: TransactionType;
  description: string;
  amount: string;
  date: string;
  category: string;
}

export type DraftField = 'description' | 'amount' | 'date' | 'category';
export type DraftErrors = Partial<Record<DraftField, string>>;

export interface Filters {
  /** AAAA-MM ou 'all'. */
  month: string;
  /** Nome da categoria ou 'all'. */
  category: string;
}

export const EXPENSE_CATEGORIES = [
  'Alimentação',
  'Moradia',
  'Transporte',
  'Saúde',
  'Lazer',
  'Educação',
  'Compras',
  'Outros',
] as const;

export const INCOME_CATEGORIES = ['Salário', 'Freelance', 'Investimentos', 'Outros'] as const;

export function categoriesFor(type: TransactionType): readonly string[] {
  return type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

export const ALL_CATEGORIES: readonly string[] = Array.from(
  new Set<string>([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES]),
);
