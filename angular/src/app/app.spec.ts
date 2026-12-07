import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';
import { Transaction } from './core/models';
import { STORAGE_KEY } from './core/storage';

const normalize = (text: string | null | undefined) => (text ?? '').replace(/\s+/g, ' ').trim();

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let el: HTMLElement;

  const $ = <T extends HTMLElement = HTMLElement>(selector: string) => el.querySelector<T>(selector)!;
  const text = (testId: string) => normalize($(`[data-testid=${testId}]`)?.textContent);
  const items = () => Array.from(el.querySelectorAll('ul[aria-label="Lançamentos"] > li'));

  async function type(selector: string, value: string) {
    const input = $<HTMLInputElement>(selector);
    input.value = value;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function choose(selector: string, value: string) {
    const select = $<HTMLSelectElement>(selector);
    select.value = value;
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();
  }

  async function clickButton(label: string) {
    const button = Array.from(el.querySelectorAll('button')).find(
      (b) => b.getAttribute('aria-label') === label || normalize(b.textContent) === label,
    );
    if (!button) throw new Error(`Botão "${label}" não encontrado`);
    button.click();
    await fixture.whenStable();
  }

  async function chooseType(type: 'income' | 'expense') {
    $<HTMLInputElement>(`input[name=tipo][value=${type}]`).click();
    await fixture.whenStable();
  }

  async function addTransaction(data: { type?: 'income' | 'expense'; description: string; amount: string; category: string }) {
    if (data.type) await chooseType(data.type);
    await type('#description', data.description);
    await type('#amount', data.amount);
    await choose('#category', data.category);
    await clickButton('Adicionar');
  }

  async function start(seed?: Transaction[]) {
    if (seed) localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
    fixture = TestBed.createComponent(App);
    el = fixture.nativeElement;
    await fixture.whenStable();
  }

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 7, 10, 0));
  });

  afterEach(() => vi.useRealTimers());

  it('começa vazio, com saldo zerado e o mês atual selecionado', async () => {
    await start();
    expect($('[data-testid=empty-list]')).toBeTruthy();
    expect(text('summary-balance')).toBe('R$ 0,00');
    expect($<HTMLSelectElement>('#filter-month').value).toBe('2026-12');
    expect($<HTMLInputElement>('#date').value).toBe('2026-12-07');
  });

  it('adiciona entrada e saída e atualiza o resumo', async () => {
    await start();
    await addTransaction({ type: 'income', description: 'Salário', amount: '5.000,00', category: 'Salário' });
    await addTransaction({ type: 'expense', description: 'Aluguel', amount: '1500', category: 'Moradia' });

    expect(text('summary-income')).toBe('R$ 5.000,00');
    expect(text('summary-expense')).toBe('R$ 1.500,00');
    expect(text('summary-balance')).toBe('R$ 3.500,00');
    expect(items()).toHaveLength(2);
    expect($('[role=status]').textContent).toContain('"Aluguel" adicionado.');
    expect($<HTMLInputElement>('#description').value).toBe('');
  });

  it('mostra erros e não salva quando os campos estão inválidos', async () => {
    await start();
    await type('#amount', '-20');
    await clickButton('Adicionar');

    expect(el.textContent).toContain('Informe uma descrição.');
    expect(el.textContent).toContain('O valor não pode ser negativo.');
    expect(el.textContent).toContain('Escolha uma categoria.');
    expect($('#description').getAttribute('aria-invalid')).toBe('true');
    expect($('#amount').getAttribute('aria-describedby')).toBe('amount-erro');
    expect($('[data-testid=empty-list]')).toBeTruthy();
  });

  it('salva no localStorage', async () => {
    await start();
    await addTransaction({ description: 'Farmácia', amount: '42,90', category: 'Saúde' });

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({ description: 'Farmácia', amount: 42.9, type: 'expense' });
  });

  it('carrega os lançamentos salvos ao abrir', async () => {
    await start([{ id: '1', type: 'expense', description: 'Padaria', amount: 12, date: '2026-12-01', category: 'Alimentação' }]);
    expect(normalize(items()[0].textContent)).toContain('Padaria');
  });

  it('edita um lançamento existente', async () => {
    await start([{ id: '1', type: 'expense', description: 'Uber', amount: 30, date: '2026-12-03', category: 'Transporte' }]);

    await clickButton('Editar Uber');
    expect(normalize($('#form-titulo').textContent)).toBe('Editar lançamento');
    expect($<HTMLInputElement>('#amount').value).toBe('30,00');
    expect($<HTMLSelectElement>('#category').value).toBe('Transporte');

    await type('#amount', '45,50');
    await clickButton('Salvar alterações');

    expect(text('summary-expense')).toBe('R$ 45,50');
    expect(normalize($('#form-titulo').textContent)).toBe('Novo lançamento');
  });

  it('cancela a edição sem alterar nada', async () => {
    await start([{ id: '1', type: 'expense', description: 'Uber', amount: 30, date: '2026-12-03', category: 'Transporte' }]);
    await clickButton('Editar Uber');
    await type('#description', '');
    await clickButton('Cancelar');

    expect(normalize(items()[0].textContent)).toContain('Uber');
    expect($<HTMLInputElement>('#description').value).toBe('');
    expect(normalize($('#form-titulo').textContent)).toBe('Novo lançamento');
  });

  it('exclui um lançamento', async () => {
    await start([{ id: '1', type: 'expense', description: 'Cinema', amount: 60, date: '2026-12-01', category: 'Lazer' }]);
    await clickButton('Excluir Cinema');

    expect($('[data-testid=empty-list]')).toBeTruthy();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual([]);
  });

  it('filtra por mês e categoria', async () => {
    await start([
      { id: '1', type: 'expense', description: 'Feira', amount: 80, date: '2026-12-02', category: 'Alimentação' },
      { id: '2', type: 'expense', description: 'Ônibus', amount: 5, date: '2026-12-03', category: 'Transporte' },
      { id: '3', type: 'expense', description: 'Restaurante', amount: 90, date: '2026-11-15', category: 'Alimentação' },
    ]);

    expect(text('list-count')).toBe('2 itens');
    await choose('#filter-month', '2026-11');
    expect(items().map((li) => normalize(li.textContent))).toEqual([expect.stringContaining('Restaurante')]);

    await choose('#filter-month', 'all');
    await choose('#filter-category', 'Alimentação');
    expect(text('list-count')).toBe('2 itens');
    expect(el.querySelector('ul[aria-label="Lançamentos"]')!.textContent).not.toContain('Ônibus');
  });

  it('mostra os gráficos por categoria e por mês', async () => {
    await start([
      { id: '1', type: 'expense', description: 'Aluguel', amount: 750, date: '2026-12-01', category: 'Moradia' },
      { id: '2', type: 'expense', description: 'Feira', amount: 250, date: '2026-12-02', category: 'Alimentação' },
      { id: '3', type: 'income', description: 'Salário', amount: 3000, date: '2026-11-05', category: 'Salário' },
    ]);

    const meters = Array.from(el.querySelectorAll('[role=meter]')).map((m) => m.getAttribute('aria-label'));
    expect(meters).toEqual(['Moradia: 75% das saídas', 'Alimentação: 25% das saídas']);
    const months = el.querySelectorAll('[data-testid=monthly-chart] > li');
    expect(months).toHaveLength(6);
    expect(normalize(months[4].getAttribute('aria-label'))).toBe(
      'Novembro de 2026: entradas R$ 3.000,00, saídas R$ 0,00',
    );
  });

  it('troca as categorias ao mudar o tipo', async () => {
    await start();
    const options = () => Array.from($<HTMLSelectElement>('#category').options).map((o) => o.value);
    expect(options()).not.toContain('Salário');
    await chooseType('income');
    expect(options()).toContain('Salário');
  });
});
