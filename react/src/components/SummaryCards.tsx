import { formatBRL } from '../lib/format'
import type { Summary } from '../lib/stats'

interface Props {
  summary: Summary
  periodLabel: string
}

export function SummaryCards({ summary, periodLabel }: Props) {
  const cards = [
    { id: 'income', label: 'Entradas', value: summary.income, color: 'text-emerald-600', icon: '↑' },
    { id: 'expense', label: 'Saídas', value: summary.expense, color: 'text-rose-600', icon: '↓' },
    {
      id: 'balance',
      label: 'Saldo',
      value: summary.balance,
      color: summary.balance < 0 ? 'text-rose-600' : 'text-slate-900',
      icon: '=',
    },
  ]

  return (
    <section aria-labelledby="resumo-titulo">
      <h2 id="resumo-titulo" className="sr-only">
        Resumo de {periodLabel}
      </h2>
      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((card) => (
          <article key={card.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="flex items-center gap-2 text-sm font-medium text-slate-500">
              <span aria-hidden="true" className="grid size-6 place-items-center rounded-full bg-slate-100 text-xs">
                {card.icon}
              </span>
              {card.label}
            </p>
            <p data-testid={`summary-${card.id}`} className={`mt-2 text-2xl font-bold tabular-nums ${card.color}`}>
              {formatBRL(card.value)}
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}
