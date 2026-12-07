import { draftFromTransaction, parseAmount, validateDraft } from './validation';
import type { TransactionDraft } from './models';

const base: TransactionDraft = {
  type: 'expense',
  description: 'Mercado',
  amount: '120,50',
  date: '2026-12-05',
  category: 'Alimentação',
};

describe('parseAmount', () => {
  it.each([
    ['120,50', 120.5],
    ['1.234,56', 1234.56],
    ['1.234', 1234],
    ['10.5', 10.5],
    ['R$ 30', 30],
    [' 7 ', 7],
    ['-15', -15],
  ])('lê "%s" como %d', (input, expected) => {
    expect(parseAmount(input)).toBe(expected);
  });

  it.each(['', 'abc', '12,3,4', '1e5', '--3'])('recusa "%s"', (input) => {
    expect(parseAmount(input)).toBeNull();
  });
});

describe('validateDraft', () => {
  it('aceita um lançamento válido e normaliza os dados', () => {
    const result = validateDraft({ ...base, description: '  Mercado  ' });
    expect(result.errors).toEqual({});
    expect(result.value).toEqual({
      type: 'expense',
      description: 'Mercado',
      amount: 120.5,
      date: '2026-12-05',
      category: 'Alimentação',
    });
  });

  it('exige descrição, valor, data e categoria', () => {
    const result = validateDraft({ ...base, description: '   ', amount: '', date: '', category: '' });
    expect(result.value).toBeNull();
    expect(result.errors).toEqual({
      description: 'Informe uma descrição.',
      amount: 'Informe o valor.',
      date: 'Informe a data.',
      category: 'Escolha uma categoria.',
    });
  });

  it('não aceita valor negativo nem zero', () => {
    expect(validateDraft({ ...base, amount: '-10' }).errors.amount).toBe(
      'O valor não pode ser negativo.',
    );
    expect(validateDraft({ ...base, amount: '0,00' }).errors.amount).toBe(
      'O valor precisa ser maior que zero.',
    );
  });

  it('avisa quando o valor não é um número', () => {
    expect(validateDraft({ ...base, amount: 'dez reais' }).errors.amount).toContain('valor válido');
  });

  it('recusa datas que não existem', () => {
    expect(validateDraft({ ...base, date: '2026-02-30' }).errors.date).toBe('Data inválida.');
  });

  it('recusa categoria de entrada em uma saída', () => {
    expect(validateDraft({ ...base, category: 'Salário' }).errors.category).toBeDefined();
    expect(validateDraft({ ...base, type: 'income', category: 'Salário' }).value).not.toBeNull();
  });

  it('limita a descrição a 60 caracteres', () => {
    expect(validateDraft({ ...base, description: 'a'.repeat(61) }).errors.description).toBeDefined();
  });

  it('arredonda o valor para centavos', () => {
    expect(validateDraft({ ...base, amount: '10,555' }).value?.amount).toBe(10.56);
  });
});

describe('draftFromTransaction', () => {
  it('converte o valor para o formato brasileiro', () => {
    const draft = draftFromTransaction({ id: '1', ...base, amount: 1500 });
    expect(draft.amount).toBe('1500,00');
  });
});
