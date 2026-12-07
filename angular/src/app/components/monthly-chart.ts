import { Component, computed, input } from '@angular/core';
import { formatBRL, monthLabel, shortMonthLabel } from '../core/format';
import { MonthTotal } from '../core/stats';

@Component({
  selector: 'app-monthly-chart',
  host: { class: 'block' },
  template: `
    <section aria-labelledby="mes-titulo" class="h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 id="mes-titulo" class="text-lg font-semibold text-slate-900">Últimos 6 meses</h2>
        <div class="flex gap-3 text-xs text-slate-500" aria-hidden="true">
          <span class="flex items-center gap-1"><span class="size-2.5 rounded-sm bg-emerald-500"></span>Entradas</span>
          <span class="flex items-center gap-1"><span class="size-2.5 rounded-sm bg-rose-500"></span>Saídas</span>
        </div>
      </div>
      <ul class="mt-4 grid h-48 grid-cols-6 items-end gap-2" data-testid="monthly-chart">
        @for (m of data(); track m.month) {
          <li class="flex h-full flex-col items-center justify-end gap-1" [attr.aria-label]="describe(m)">
            <div class="flex h-full w-full items-end justify-center gap-1" aria-hidden="true">
              <div class="w-1/3 max-w-5 rounded-t bg-emerald-500 transition-all" [style.height.%]="(m.income / max()) * 100"></div>
              <div class="w-1/3 max-w-5 rounded-t bg-rose-500 transition-all" [style.height.%]="(m.expense / max()) * 100"></div>
            </div>
            <span class="text-xs capitalize text-slate-500" aria-hidden="true">{{ short(m.month) }}</span>
          </li>
        }
      </ul>
    </section>
  `,
})
export class MonthlyChart {
  readonly data = input.required<MonthTotal[]>();
  protected readonly short = shortMonthLabel;
  protected readonly max = computed(() =>
    Math.max(1, ...this.data().flatMap((m) => [m.income, m.expense])),
  );

  protected describe(m: MonthTotal): string {
    return `${monthLabel(m.month)}: entradas ${formatBRL(m.income)}, saídas ${formatBRL(m.expense)}`;
  }
}
