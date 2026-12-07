import { formatBRL } from '../lib/format'
import type { CategoryTotal } from '../lib/stats'

const COLORS = ['bg-rose-500', 'bg-amber-500', 'bg-sky-500', 'bg-violet-500', 'bg-emerald-500', 'bg-pink-500', 'bg-teal-500', 'bg-slate-500']

export function CategoryChart({ data }: { data: CategoryTotal[] }) {
  return (
    <section aria-labelledby="cat-titulo" className="h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 id="cat-titulo" className="text-lg font-semibold text-slate-900">
        Gastos por categoria
      </h2>
      {data.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">Sem saídas no período.</p>
      ) : (
        <ul className="mt-4 space-y-3" data-testid="category-chart">
          {data.map((item, index) => (
            <li key={item.category}>
              <div className="flex justify-between text-sm">
                <span className="font-medium text-slate-700">{item.category}</span>
                <span className="tabular-nums text-slate-500">
                  {formatBRL(item.total)} · {item.percent}%
                </span>
              </div>
              <div
                className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-100"
                role="meter"
                aria-label={`${item.category}: ${item.percent}% das saídas`}
                aria-valuenow={item.percent}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div className={`h-full rounded-full ${COLORS[index % COLORS.length]}`} style={{ width: `${item.percent}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
