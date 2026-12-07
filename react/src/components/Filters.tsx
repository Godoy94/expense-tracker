import { monthLabel } from '../lib/format'
import { ALL_CATEGORIES, type Filters as FiltersValue } from '../lib/models'

interface Props {
  filters: FiltersValue
  months: string[]
  onChange: (filters: FiltersValue) => void
}

const selectClass =
  'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200'

export function Filters({ filters, months, onChange }: Props) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div>
        <label htmlFor="filter-month" className="text-sm font-medium text-slate-600">
          Filtrar por mês
        </label>
        <select
          id="filter-month"
          value={filters.month}
          onChange={(e) => onChange({ ...filters, month: e.target.value })}
          className={selectClass}
        >
          <option value="all">Todos os meses</option>
          {months.map((month) => (
            <option key={month} value={month}>
              {monthLabel(month)}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="filter-category" className="text-sm font-medium text-slate-600">
          Filtrar por categoria
        </label>
        <select
          id="filter-category"
          value={filters.category}
          onChange={(e) => onChange({ ...filters, category: e.target.value })}
          className={selectClass}
        >
          <option value="all">Todas as categorias</option>
          {ALL_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
