import { useMemo, useState } from 'react'
import { CategoryChart } from './components/CategoryChart'
import { Filters } from './components/Filters'
import { MonthlyChart } from './components/MonthlyChart'
import { SummaryCards } from './components/SummaryCards'
import { TransactionForm } from './components/TransactionForm'
import { TransactionList } from './components/TransactionList'
import { useTransactions } from './hooks/useTransactions'
import { monthKey, monthLabel, todayISO } from './lib/format'
import type { Filters as FiltersValue, Transaction } from './lib/models'
import { availableMonths, expensesByCategory, filterTransactions, monthlyTotals, summarize } from './lib/stats'

export default function App() {
  const today = todayISO()
  const currentMonth = monthKey(today)
  const { transactions, add, update, remove } = useTransactions()
  const [filters, setFilters] = useState<FiltersValue>({ month: currentMonth, category: 'all' })
  const [editing, setEditing] = useState<Transaction | null>(null)
  const [message, setMessage] = useState('')

  const months = useMemo(() => availableMonths(transactions, currentMonth), [transactions, currentMonth])
  const visible = useMemo(() => filterTransactions(transactions, filters), [transactions, filters])
  const ofMonth = useMemo(
    () => filterTransactions(transactions, { month: filters.month, category: 'all' }),
    [transactions, filters.month],
  )
  const periodLabel = filters.month === 'all' ? 'todos os meses' : monthLabel(filters.month)

  function save(data: Omit<Transaction, 'id'>) {
    if (editing) {
      update(editing.id, data)
      setEditing(null)
      setMessage('Lançamento atualizado.')
    } else {
      add(data)
      setMessage(`"${data.description}" adicionado.`)
    }
  }

  function handleDelete(transaction: Transaction) {
    remove(transaction.id)
    if (editing?.id === transaction.id) setEditing(null)
    setMessage(`"${transaction.description}" excluído.`)
  }

  return (
    <div className="min-h-screen">
      <header className="bg-gradient-to-br from-emerald-700 to-teal-600 pb-24 pt-8 text-white">
        <div className="mx-auto max-w-6xl px-4">
          <p className="text-sm font-medium text-emerald-100">Finanças pessoais</p>
          <h1 className="text-3xl font-bold tracking-tight">Controle de Gastos</h1>
          <p className="mt-1 text-emerald-50">Anote o que entra e o que sai e veja para onde vai o seu dinheiro.</p>
        </div>
      </header>

      <main className="mx-auto -mt-16 max-w-6xl space-y-6 px-4 pb-12">
        <SummaryCards summary={summarize(ofMonth)} periodLabel={periodLabel} />

        <p role="status" aria-live="polite" className="sr-only">
          {message}
        </p>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,380px)_1fr]">
          <TransactionForm
            key={editing?.id ?? 'novo'}
            editing={editing}
            today={today}
            onSave={save}
            onCancel={() => setEditing(null)}
          />

          <section aria-labelledby="lista-titulo" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-baseline justify-between gap-2">
              <h2 id="lista-titulo" className="text-lg font-semibold text-slate-900">
                Lançamentos
              </h2>
              <span className="text-sm text-slate-500" data-testid="list-count">
                {visible.length} {visible.length === 1 ? 'item' : 'itens'}
              </span>
            </div>
            <Filters filters={filters} months={months} onChange={setFilters} />
            <div className="mt-4">
              <TransactionList
                transactions={visible}
                editingId={editing?.id ?? null}
                onEdit={setEditing}
                onDelete={handleDelete}
              />
            </div>
          </section>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <CategoryChart data={expensesByCategory(ofMonth)} />
          <MonthlyChart data={monthlyTotals(transactions, filters.month === 'all' ? currentMonth : filters.month)} />
        </div>
      </main>

      <footer className="pb-8 text-center text-sm text-slate-500">
        Os dados ficam salvos só neste navegador (localStorage).
      </footer>
    </div>
  )
}
