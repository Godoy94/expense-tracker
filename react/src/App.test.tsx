import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { STORAGE_KEY } from './lib/storage'
import type { Transaction } from './lib/models'

const normalize = (text: string | null) => (text ?? '').replace(/\s/g, ' ')

function seed(list: Transaction[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
}

async function addTransaction(
  user: ReturnType<typeof userEvent.setup>,
  data: { type?: 'Entrada' | 'Saída'; description: string; amount: string; category: string; date?: string },
) {
  if (data.type) await user.click(screen.getByLabelText(data.type))
  await user.type(screen.getByLabelText('Descrição'), data.description)
  await user.type(screen.getByLabelText('Valor (R$)'), data.amount)
  if (data.date) {
    await user.clear(screen.getByLabelText('Data'))
    await user.type(screen.getByLabelText('Data'), data.date)
  }
  await user.selectOptions(screen.getByLabelText('Categoria'), data.category)
  await user.click(screen.getByRole('button', { name: 'Adicionar' }))
}

describe('App', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 7, 10, 0))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('começa vazio, com saldo zerado e o mês atual selecionado', () => {
    render(<App />)
    expect(screen.getByTestId('empty-list')).toBeInTheDocument()
    expect(normalize(screen.getByTestId('summary-balance').textContent)).toBe('R$ 0,00')
    expect(screen.getByLabelText('Filtrar por mês')).toHaveValue('2026-12')
    expect(screen.getByLabelText('Data')).toHaveValue('2026-12-07')
  })

  it('adiciona entrada e saída e atualiza o resumo', async () => {
    const user = userEvent.setup()
    render(<App />)

    await addTransaction(user, { type: 'Entrada', description: 'Salário', amount: '5.000,00', category: 'Salário' })
    await addTransaction(user, { type: 'Saída', description: 'Aluguel', amount: '1500', category: 'Moradia' })

    expect(normalize(screen.getByTestId('summary-income').textContent)).toBe('R$ 5.000,00')
    expect(normalize(screen.getByTestId('summary-expense').textContent)).toBe('R$ 1.500,00')
    expect(normalize(screen.getByTestId('summary-balance').textContent)).toBe('R$ 3.500,00')
    expect(within(screen.getByRole('list', { name: 'Lançamentos' })).getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByRole('status')).toHaveTextContent('"Aluguel" adicionado.')
  })

  it('mostra erros e não salva quando os campos estão inválidos', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText('Valor (R$)'), '-20')
    await user.click(screen.getByRole('button', { name: 'Adicionar' }))

    expect(screen.getByText('Informe uma descrição.')).toBeInTheDocument()
    expect(screen.getByText('O valor não pode ser negativo.')).toBeInTheDocument()
    expect(screen.getByText('Escolha uma categoria.')).toBeInTheDocument()
    expect(screen.getByLabelText('Descrição')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByTestId('empty-list')).toBeInTheDocument()
  })

  it('salva no localStorage e recarrega depois', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<App />)
    await addTransaction(user, { description: 'Farmácia', amount: '42,90', category: 'Saúde' })
    unmount()

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!)
    expect(saved).toHaveLength(1)
    expect(saved[0]).toMatchObject({ description: 'Farmácia', amount: 42.9, type: 'expense' })

    render(<App />)
    expect(screen.getByText('Farmácia')).toBeInTheDocument()
  })

  it('edita um lançamento existente', async () => {
    seed([{ id: '1', type: 'expense', description: 'Uber', amount: 30, date: '2026-12-03', category: 'Transporte' }])
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Editar Uber' }))
    expect(screen.getByRole('heading', { name: 'Editar lançamento' })).toBeInTheDocument()
    expect(screen.getByLabelText('Valor (R$)')).toHaveValue('30,00')

    await user.clear(screen.getByLabelText('Valor (R$)'))
    await user.type(screen.getByLabelText('Valor (R$)'), '45,50')
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }))

    expect(normalize(screen.getByTestId('summary-expense').textContent)).toBe('R$ 45,50')
    expect(screen.getByRole('heading', { name: 'Novo lançamento' })).toBeInTheDocument()
  })

  it('cancela a edição sem alterar nada', async () => {
    seed([{ id: '1', type: 'expense', description: 'Uber', amount: 30, date: '2026-12-03', category: 'Transporte' }])
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Editar Uber' }))
    await user.clear(screen.getByLabelText('Descrição'))
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(screen.getByText('Uber')).toBeInTheDocument()
    expect(screen.getByLabelText('Descrição')).toHaveValue('')
  })

  it('exclui um lançamento', async () => {
    seed([{ id: '1', type: 'expense', description: 'Cinema', amount: 60, date: '2026-12-01', category: 'Lazer' }])
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Excluir Cinema' }))
    expect(screen.queryByText('Cinema')).not.toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual([])
  })

  it('filtra por mês e categoria', async () => {
    seed([
      { id: '1', type: 'expense', description: 'Feira', amount: 80, date: '2026-12-02', category: 'Alimentação' },
      { id: '2', type: 'expense', description: 'Ônibus', amount: 5, date: '2026-12-03', category: 'Transporte' },
      { id: '3', type: 'expense', description: 'Restaurante', amount: 90, date: '2026-11-15', category: 'Alimentação' },
    ])
    const user = userEvent.setup()
    render(<App />)

    expect(screen.getByTestId('list-count')).toHaveTextContent('2 itens')
    await user.selectOptions(screen.getByLabelText('Filtrar por mês'), '2026-11')
    expect(screen.getByText('Restaurante')).toBeInTheDocument()
    expect(screen.queryByText('Feira')).not.toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Filtrar por mês'), 'all')
    await user.selectOptions(screen.getByLabelText('Filtrar por categoria'), 'Alimentação')
    expect(screen.getByTestId('list-count')).toHaveTextContent('2 itens')
    expect(screen.queryByText('Ônibus')).not.toBeInTheDocument()
  })

  it('mostra os gráficos por categoria e por mês', () => {
    seed([
      { id: '1', type: 'expense', description: 'Aluguel', amount: 750, date: '2026-12-01', category: 'Moradia' },
      { id: '2', type: 'expense', description: 'Feira', amount: 250, date: '2026-12-02', category: 'Alimentação' },
      { id: '3', type: 'income', description: 'Salário', amount: 3000, date: '2026-11-05', category: 'Salário' },
    ])
    render(<App />)

    expect(screen.getByRole('meter', { name: 'Moradia: 75% das saídas' })).toBeInTheDocument()
    expect(screen.getByRole('meter', { name: 'Alimentação: 25% das saídas' })).toBeInTheDocument()
    const months = within(screen.getByTestId('monthly-chart')).getAllByRole('listitem')
    expect(months).toHaveLength(6)
    expect(normalize(months[4].getAttribute('aria-label'))).toBe('Novembro de 2026: entradas R$ 3.000,00, saídas R$ 0,00')
  })

  it('troca as categorias ao mudar o tipo', async () => {
    const user = userEvent.setup()
    render(<App />)
    const select = screen.getByLabelText('Categoria')
    expect(within(select).queryByRole('option', { name: 'Salário' })).not.toBeInTheDocument()
    await user.click(screen.getByLabelText('Entrada'))
    expect(within(select).getByRole('option', { name: 'Salário' })).toBeInTheDocument()
  })
})
