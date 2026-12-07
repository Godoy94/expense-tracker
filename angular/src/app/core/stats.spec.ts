import type { Transaction } from './models';
import {
  availableMonths,
  expensesByCategory,
  filterTransactions,
  monthlyTotals,
  summarize,
} from './stats';

const t = (partial: Partial<Transaction> & Pick<Transaction, 'id'>): Transaction => ({
  type: 'expense',
  description: 'Teste',
  amount: 10,
  date: '2026-12-01',
  category: 'Outros',
  ...partial,
});

const data: Transaction[] = [
  t({ id: '1', type: 'income', amount: 5000, category: 'Salário', date: '2026-12-05' }),
  t({ id: '2', amount: 1200, category: 'Moradia', date: '2026-12-10' }),
  t({ id: '3', amount: 300.1, category: 'Alimentação', date: '2026-12-02' }),
  t({ id: '4', amount: 99.9, category: 'Alimentação', date: '2026-11-20' }),
  t({ id: '5', type: 'income', amount: 800, category: 'Freelance', date: '2026-10-15' }),
];

describe('summarize', () => {
  it('soma entradas, saídas e calcula o saldo', () => {
    expect(summarize(data)).toEqual({ income: 5800, expense: 1600, balance: 4200 });
  });

  it('retorna zeros para lista vazia', () => {
    expect(summarize([])).toEqual({ income: 0, expense: 0, balance: 0 });
  });

  it('evita erro de ponto flutuante', () => {
    const list = [t({ id: 'a', amount: 0.1 }), t({ id: 'b', amount: 0.2 })];
    expect(summarize(list).expense).toBe(0.3);
  });
});

describe('filterTransactions', () => {
  it('filtra por mês e ordena do mais recente para o mais antigo', () => {
    const result = filterTransactions(data, { month: '2026-12', category: 'all' });
    expect(result.map((x) => x.id)).toEqual(['2', '1', '3']);
  });

  it('filtra por categoria em todos os meses', () => {
    const result = filterTransactions(data, { month: 'all', category: 'Alimentação' });
    expect(result.map((x) => x.id)).toEqual(['3', '4']);
  });

  it('combina mês e categoria', () => {
    expect(filterTransactions(data, { month: '2026-11', category: 'Moradia' })).toEqual([]);
  });
});

describe('availableMonths', () => {
  it('lista os meses com lançamentos e inclui o mês atual', () => {
    expect(availableMonths(data, '2027-01')).toEqual(['2027-01', '2026-12', '2026-11', '2026-10']);
  });
});

describe('expensesByCategory', () => {
  it('agrupa só as saídas e calcula o percentual', () => {
    expect(expensesByCategory(data)).toEqual([
      { category: 'Moradia', total: 1200, percent: 75 },
      { category: 'Alimentação', total: 400, percent: 25 },
    ]);
  });

  it('retorna lista vazia quando não há saídas', () => {
    expect(expensesByCategory([data[0]])).toEqual([]);
  });
});

describe('monthlyTotals', () => {
  it('monta os últimos meses mesmo quando não há lançamentos, virando o ano', () => {
    const result = monthlyTotals(data, '2027-01', 4);
    expect(result).toEqual([
      { month: '2026-10', income: 800, expense: 0 },
      { month: '2026-11', income: 0, expense: 99.9 },
      { month: '2026-12', income: 5000, expense: 1500.1 },
      { month: '2027-01', income: 0, expense: 0 },
    ]);
  });
});
