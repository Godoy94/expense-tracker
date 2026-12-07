import { formatBRL, formatDate } from '../lib/format'
import type { Transaction } from '../lib/models'

interface Props {
  transactions: Transaction[]
  editingId: string | null
  onEdit: (transaction: Transaction) => void
  onDelete: (transaction: Transaction) => void
}

export function TransactionList({ transactions, editingId, onEdit, onDelete }: Props) {
  if (transactions.length === 0) {
    return (
      <p data-testid="empty-list" className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
        Nenhum lançamento encontrado para esse filtro.
      </p>
    )
  }

  return (
    <ul aria-label="Lançamentos" className="divide-y divide-slate-100">
      {transactions.map((t) => (
        <li
          key={t.id}
          className={`flex flex-wrap items-center gap-3 py-3 ${editingId === t.id ? 'rounded-lg bg-amber-50 px-2' : ''}`}
        >
          <span
            aria-hidden="true"
            className={`grid size-10 shrink-0 place-items-center rounded-full text-lg font-bold ${
              t.type === 'income' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
            }`}
          >
            {t.type === 'income' ? '↑' : '↓'}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium text-slate-900">{t.description}</p>
            <p className="text-sm text-slate-500">
              {t.category} · {formatDate(t.date)}
            </p>
          </div>
          <p className={`font-semibold tabular-nums ${t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
            <span className="sr-only">{t.type === 'income' ? 'Entrada de' : 'Saída de'} </span>
            {t.type === 'income' ? '+ ' : '− '}
            {formatBRL(t.amount)}
          </p>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => onEdit(t)}
              aria-label={`Editar ${t.description}`}
              className="rounded-lg px-2.5 py-1.5 text-sm text-slate-600 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-emerald-500"
            >
              Editar
            </button>
            <button
              type="button"
              onClick={() => onDelete(t)}
              aria-label={`Excluir ${t.description}`}
              className="rounded-lg px-2.5 py-1.5 text-sm text-rose-600 transition hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-rose-500"
            >
              Excluir
            </button>
          </div>
        </li>
      ))}
    </ul>
  )
}
