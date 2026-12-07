import { Component, computed, input } from '@angular/core';
import { formatBRL } from '../core/format';
import { Summary } from '../core/stats';

@Component({
  selector: 'app-summary-cards',
  host: { class: 'block' },
  template: `
    <section aria-labelledby="resumo-titulo">
      <h2 id="resumo-titulo" class="sr-only">Resumo de {{ periodLabel() }}</h2>
      <div class="grid gap-4 sm:grid-cols-3">
        @for (card of cards(); track card.id) {
          <article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p class="flex items-center gap-2 text-sm font-medium text-slate-500">
              <span aria-hidden="true" class="grid size-6 place-items-center rounded-full bg-slate-100 text-xs">
                {{ card.icon }}
              </span>
              {{ card.label }}
            </p>
            <p [attr.data-testid]="'summary-' + card.id" class="mt-2 text-2xl font-bold tabular-nums" [class]="card.color">
              {{ format(card.value) }}
            </p>
          </article>
        }
      </div>
    </section>
  `,
})
export class SummaryCards {
  readonly summary = input.required<Summary>();
  readonly periodLabel = input.required<string>();
  protected readonly format = formatBRL;

  protected readonly cards = computed(() => {
    const s = this.summary();
    return [
      { id: 'income', label: 'Entradas', value: s.income, color: 'text-emerald-600', icon: '↑' },
      { id: 'expense', label: 'Saídas', value: s.expense, color: 'text-rose-600', icon: '↓' },
      {
        id: 'balance',
        label: 'Saldo',
        value: s.balance,
        color: s.balance < 0 ? 'text-rose-600' : 'text-slate-900',
        icon: '=',
      },
    ];
  });
}
