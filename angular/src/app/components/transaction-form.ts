import { Component, input, linkedSignal, output, signal } from '@angular/core';
import {
  categoriesFor,
  DraftErrors,
  DraftField,
  Transaction,
  TransactionDraft,
  TransactionType,
} from '../core/models';
import { draftFromTransaction, emptyDraft, validateDraft } from '../core/validation';

@Component({
  selector: 'app-transaction-form',
  host: { class: 'block' },
  templateUrl: './transaction-form.html',
})
export class TransactionForm {
  readonly editing = input<Transaction | null>(null);
  readonly today = input.required<string>();
  readonly saved = output<Omit<Transaction, 'id'>>();
  readonly cancelled = output<void>();

  protected readonly types: TransactionType[] = ['expense', 'income'];
  protected readonly categoriesFor = categoriesFor;

  protected readonly draft = linkedSignal<TransactionDraft>(() => {
    const editing = this.editing();
    return editing ? draftFromTransaction(editing) : emptyDraft(this.today());
  });
  protected readonly errors = linkedSignal<DraftErrors>(() => {
    this.editing();
    return {};
  });
  protected readonly inputClass = signal(
    'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 shadow-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 aria-[invalid=true]:border-rose-400',
  );

  protected change(field: keyof TransactionDraft, event: Event): void {
    const value = (event.target as HTMLInputElement | HTMLSelectElement).value;
    this.draft.update((current) => ({ ...current, [field]: value }));
    if (field in this.errors()) {
      this.errors.update((current) => ({ ...current, [field]: undefined }));
    }
  }

  protected changeType(type: TransactionType): void {
    this.draft.update((current) => ({
      ...current,
      type,
      category: categoriesFor(type).includes(current.category) ? current.category : '',
    }));
  }

  protected typeClass(type: TransactionType): string {
    if (this.draft().type !== type) return 'text-slate-500 hover:text-slate-700';
    return type === 'income' ? 'bg-white text-emerald-700 shadow-sm' : 'bg-white text-rose-700 shadow-sm';
  }

  protected errorId(field: DraftField): string | null {
    return this.errors()[field] ? `${field}-erro` : null;
  }

  protected submit(event: Event): void {
    event.preventDefault();
    const draft = this.draft();
    const result = validateDraft(draft);
    this.errors.set(result.errors);
    if (!result.value) return;
    this.saved.emit(result.value);
    if (!this.editing()) this.draft.set({ ...emptyDraft(draft.date), type: draft.type });
  }
}
