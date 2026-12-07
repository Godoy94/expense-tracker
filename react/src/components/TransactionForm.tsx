import { useState, type FormEvent } from 'react'
import { categoriesFor, type DraftErrors, type DraftField, type Transaction, type TransactionDraft, type TransactionType } from '../lib/models'
import { draftFromTransaction, emptyDraft, validateDraft } from '../lib/validation'

interface Props {
  editing: Transaction | null
  today: string
  onSave: (data: Omit<Transaction, 'id'>) => void
  onCancel: () => void
}

const inputClass =
  'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 shadow-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 aria-[invalid=true]:border-rose-400'

export function TransactionForm({ editing, today, onSave, onCancel }: Props) {
  const [draft, setDraft] = useState<TransactionDraft>(() =>
    editing ? draftFromTransaction(editing) : emptyDraft(today),
  )
  const [errors, setErrors] = useState<DraftErrors>({})

  function change(field: keyof TransactionDraft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }))
    if (field in errors) setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function changeType(type: TransactionType) {
    setDraft((current) => ({
      ...current,
      type,
      category: categoriesFor(type).includes(current.category) ? current.category : '',
    }))
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const result = validateDraft(draft)
    setErrors(result.errors)
    if (!result.value) return
    onSave(result.value)
    if (!editing) setDraft({ ...emptyDraft(draft.date), type: draft.type })
  }

  const errorProps = (field: DraftField) => ({
    'aria-invalid': errors[field] ? true : undefined,
    'aria-describedby': errors[field] ? `${field}-erro` : undefined,
  })

  const errorText = (field: DraftField) =>
    errors[field] ? (
      <p id={`${field}-erro`} className="mt-1 text-sm text-rose-600">
        {errors[field]}
      </p>
    ) : null

  return (
    <section aria-labelledby="form-titulo" className="h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 id="form-titulo" className="text-lg font-semibold text-slate-900">
        {editing ? 'Editar lançamento' : 'Novo lançamento'}
      </h2>

      <form noValidate onSubmit={submit} className="mt-4 space-y-4">
        <fieldset>
          <legend className="text-sm font-medium text-slate-700">Tipo</legend>
          <div className="mt-1 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
            {(['expense', 'income'] as const).map((type) => (
              <label
                key={type}
                className={`cursor-pointer rounded-lg px-3 py-2 text-center text-sm font-medium transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-emerald-400 ${
                  draft.type === type
                    ? type === 'income'
                      ? 'bg-white text-emerald-700 shadow-sm'
                      : 'bg-white text-rose-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <input
                  type="radio"
                  name="tipo"
                  value={type}
                  checked={draft.type === type}
                  onChange={() => changeType(type)}
                  className="sr-only"
                />
                {type === 'income' ? 'Entrada' : 'Saída'}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="description" className="text-sm font-medium text-slate-700">
            Descrição
          </label>
          <input
            id="description"
            value={draft.description}
            onChange={(e) => change('description', e.target.value)}
            placeholder="Ex.: Mercado do mês"
            maxLength={80}
            className={inputClass}
            {...errorProps('description')}
          />
          {errorText('description')}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="amount" className="text-sm font-medium text-slate-700">
              Valor (R$)
            </label>
            <input
              id="amount"
              inputMode="decimal"
              value={draft.amount}
              onChange={(e) => change('amount', e.target.value)}
              placeholder="0,00"
              className={inputClass}
              {...errorProps('amount')}
            />
            {errorText('amount')}
          </div>
          <div>
            <label htmlFor="date" className="text-sm font-medium text-slate-700">
              Data
            </label>
            <input
              id="date"
              type="date"
              value={draft.date}
              onChange={(e) => change('date', e.target.value)}
              className={inputClass}
              {...errorProps('date')}
            />
            {errorText('date')}
          </div>
        </div>

        <div>
          <label htmlFor="category" className="text-sm font-medium text-slate-700">
            Categoria
          </label>
          <select
            id="category"
            value={draft.category}
            onChange={(e) => change('category', e.target.value)}
            className={inputClass}
            {...errorProps('category')}
          >
            <option value="">Selecione…</option>
            {categoriesFor(draft.type).map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errorText('category')}
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="submit"
            className="flex-1 rounded-lg bg-emerald-600 px-4 py-2.5 font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            {editing ? 'Salvar alterações' : 'Adicionar'}
          </button>
          {editing && (
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-slate-300 px-4 py-2.5 font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400"
            >
              Cancelar
            </button>
          )}
        </div>
      </form>
    </section>
  )
}
