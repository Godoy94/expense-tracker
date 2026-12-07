import { addMonths, formatBRL, formatDate, monthLabel, shortMonthLabel, todayISO } from './format';
import { loadTransactions, saveTransactions, STORAGE_KEY } from './storage';

const normalize = (text: string) => text.replace(/\s/g, ' ');

describe('formatação', () => {
  it('formata valores em reais', () => {
    expect(normalize(formatBRL(1234.5))).toBe('R$ 1.234,50');
    expect(normalize(formatBRL(-20))).toBe('-R$ 20,00');
  });

  it('formata datas no padrão brasileiro', () => {
    expect(formatDate('2026-03-09')).toBe('09/03/2026');
  });

  it('gera nomes de mês em português', () => {
    expect(monthLabel('2026-12')).toBe('Dezembro de 2026');
    expect(shortMonthLabel('2026-03')).toBe('mar');
  });

  it('soma e subtrai meses atravessando o ano', () => {
    expect(addMonths('2026-12', 1)).toBe('2027-01');
    expect(addMonths('2026-01', -2)).toBe('2025-11');
  });

  it('usa a data local para o dia de hoje', () => {
    expect(todayISO(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
  });
});

describe('armazenamento', () => {
  beforeEach(() => localStorage.clear());

  it('salva e carrega os lançamentos', () => {
    const list = [
      { id: '1', type: 'expense' as const, description: 'Pão', amount: 8, date: '2026-12-01', category: 'Alimentação' },
    ];
    saveTransactions(list);
    expect(loadTransactions()).toEqual(list);
  });

  it('ignora JSON quebrado', () => {
    localStorage.setItem(STORAGE_KEY, '{quebrado');
    expect(loadTransactions()).toEqual([]);
  });

  it('descarta itens com formato inválido', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([{ id: 1 }, { id: '2', type: 'expense', description: 'Ok', amount: 5, date: '2026-12-01', category: 'Outros' }]),
    );
    expect(loadTransactions().map((t) => t.id)).toEqual(['2']);
  });
});
