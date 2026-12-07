import { formatBRL, monthLabel, shortMonthLabel } from '../lib/format'
import type { MonthTotal } from '../lib/stats'

export function MonthlyChart({ data }: { data: MonthTotal[] }) {
  const max = Math.max(1, ...data.flatMap((m) => [m.income, m.expense]))

  return (
    <section aria-labelledby="mes-titulo" className="h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="mes-titulo" className="text-lg font-semibold text-slate-900">
          Últimos 6 meses
        </h2>
        <div className="flex gap-3 text-xs text-slate-500" aria-hidden="true">
          <span className="flex items-center gap-1"><span className="size-2.5 rounded-sm bg-emerald-500" />Entradas</span>
          <span className="flex items-center gap-1"><span className="size-2.5 rounded-sm bg-rose-500" />Saídas</span>
        </div>
      </div>
      <ul className="mt-4 grid h-48 grid-cols-6 items-end gap-2" data-testid="monthly-chart">
        {data.map((m) => (
          <li
            key={m.month}
            className="flex h-full flex-col items-center justify-end gap-1"
            aria-label={`${monthLabel(m.month)}: entradas ${formatBRL(m.income)}, saídas ${formatBRL(m.expense)}`}
          >
            <div className="flex h-full w-full items-end justify-center gap-1" aria-hidden="true">
              <div className="w-1/3 max-w-5 rounded-t bg-emerald-500 transition-all" style={{ height: `${(m.income / max) * 100}%` }} />
              <div className="w-1/3 max-w-5 rounded-t bg-rose-500 transition-all" style={{ height: `${(m.expense / max) * 100}%` }} />
            </div>
            <span className="text-xs capitalize text-slate-500" aria-hidden="true">{shortMonthLabel(m.month)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
