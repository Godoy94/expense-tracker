import { Component, input, output } from '@angular/core';
import { formatBRL, formatDate } from '../core/format';
import { Transaction } from '../core/models';

@Component({
  selector: 'app-transaction-list',
  host: { class: 'block' },
  template: `
    @if (transactions().length === 0) {
      <p data-testid="empty-list" class="rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
        Nenhum lançamento encontrado para esse filtro.
      </p>
    } @else {
      <ul aria-label="Lançamentos" class="divide-y divide-slate-100">
        @for (t of transactions(); track t.id) {
          <li class="flex flex-wrap items-center gap-3 py-3" [class]="editingId() === t.id ? 'rounded-lg bg-amber-50 px-2' : ''">
            <span
              aria-hidden="true"
              class="grid size-10 shrink-0 place-items-center rounded-full text-lg font-bold"
              [class]="t.type === 'income' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'"
            >{{ t.type === 'income' ? '↑' : '↓' }}</span>
            <div class="min-w-0 flex-1">
              <p class="truncate font-medium text-slate-900">{{ t.description }}</p>
              <p class="text-sm text-slate-500">{{ t.category }} · {{ date(t.date) }}</p>
            </div>
            <p class="font-semibold tabular-nums" [class]="t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'">
              <span class="sr-only">{{ t.type === 'income' ? 'Entrada de' : 'Saída de' }} </span>
              {{ t.type === 'income' ? '+' : '−' }} {{ money(t.amount) }}
            </p>
            <div class="flex gap-1">
              <button
                type="button"
                (click)="edit.emit(t)"
                [attr.aria-label]="'Editar ' + t.description"
                class="rounded-lg px-2.5 py-1.5 text-sm text-slate-600 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-emerald-500"
              >Editar</button>
              <button
                type="button"
                (click)="remove.emit(t)"
                [attr.aria-label]="'Excluir ' + t.description"
                class="rounded-lg px-2.5 py-1.5 text-sm text-rose-600 transition hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-rose-500"
              >Excluir</button>
            </div>
          </li>
        }
      </ul>
    }
  `,
})
export class TransactionList {
  readonly transactions = input.required<Transaction[]>();
  readonly editingId = input<string | null>(null);
  readonly edit = output<Transaction>();
  readonly remove = output<Transaction>();
  protected readonly money = formatBRL;
  protected readonly date = formatDate;
}
