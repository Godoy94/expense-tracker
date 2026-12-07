import { categoriesFor, type DraftErrors, type Transaction, type TransactionDraft } from './models';

/**
 * Lê um valor digitado pelo usuário. Aceita "1.234,56", "12,5", "R$ 30" e "10.50".
 * Retorna null quando o texto não é um número.
 */
export function parseAmount(input: string): number | null {
  let text = input.replace(/R\$/gi, '').replace(/\s/g, '');
  if (text === '') return null;

  const negative = text.startsWith('-');
  if (negative) text = text.slice(1);

  if (text.includes(',')) {
    text = text.replace(/\./g, '').replace(',', '.');
  } else if (/^\d{1,3}(\.\d{3})+$/.test(text)) {
    text = text.replace(/\./g, '');
  }

  if (!/^\d+(\.\d+)?$/.test(text)) return null;
  const value = Number(text);
  return negative ? -value : value;
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

export interface ValidationResult {
  errors: DraftErrors;
  value: Omit<Transaction, 'id'> | null;
}

export function validateDraft(draft: TransactionDraft): ValidationResult {
  const errors: DraftErrors = {};
  const description = draft.description.trim();
  const amount = parseAmount(draft.amount);

  if (!description) {
    errors.description = 'Informe uma descrição.';
  } else if (description.length > 60) {
    errors.description = 'Use no máximo 60 caracteres.';
  }

  if (draft.amount.trim() === '') {
    errors.amount = 'Informe o valor.';
  } else if (amount === null) {
    errors.amount = 'Digite um valor válido, por exemplo 25,90.';
  } else if (amount < 0) {
    errors.amount = 'O valor não pode ser negativo.';
  } else if (amount === 0) {
    errors.amount = 'O valor precisa ser maior que zero.';
  }

  if (!draft.date) {
    errors.date = 'Informe a data.';
  } else if (!isValidDate(draft.date)) {
    errors.date = 'Data inválida.';
  }

  if (!draft.category) {
    errors.category = 'Escolha uma categoria.';
  } else if (!categoriesFor(draft.type).includes(draft.category)) {
    errors.category = 'Categoria não combina com o tipo escolhido.';
  }

  if (Object.keys(errors).length > 0 || amount === null) {
    return { errors, value: null };
  }

  return {
    errors,
    value: {
      type: draft.type,
      description,
      amount: Math.round(amount * 100) / 100,
      date: draft.date,
      category: draft.category,
    },
  };
}

export function draftFromTransaction(transaction: Transaction): TransactionDraft {
  return {
    type: transaction.type,
    description: transaction.description,
    amount: transaction.amount.toFixed(2).replace('.', ','),
    date: transaction.date,
    category: transaction.category,
  };
}

export function emptyDraft(date: string): TransactionDraft {
  return { type: 'expense', description: '', amount: '', date, category: '' };
}
