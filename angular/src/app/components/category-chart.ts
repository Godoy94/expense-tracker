import { Component, input } from '@angular/core';
import { formatBRL } from '../core/format';
import { CategoryTotal } from '../core/stats';

const COLORS = ['bg-rose-500', 'bg-amber-500', 'bg-sky-500', 'bg-violet-500', 'bg-emerald-500', 'bg-pink-500', 'bg-teal-500', 'bg-slate-500'];

@Component({
  selector: 'app-category-chart',
  host: { class: 'block' },
  template: `
    <section aria-labelledby="cat-titulo" class="h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 id="cat-titulo" class="text-lg font-semibold text-slate-900">Gastos por categoria</h2>
      @if (data().length === 0) {
        <p class="mt-4 text-sm text-slate-500">Sem saídas no período.</p>
      } @else {
        <ul class="mt-4 space-y-3" data-testid="category-chart">
          @for (item of data(); track item.category; let i = $index) {
            <li>
              <div class="flex justify-between text-sm">
                <span class="font-medium text-slate-700">{{ item.category }}</span>
                <span class="tabular-nums text-slate-500">{{ money(item.total) }} · {{ item.percent }}%</span>
              </div>
              <div
                class="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-100"
                role="meter"
                [attr.aria-label]="item.category + ': ' + item.percent + '% das saídas'"
                [attr.aria-valuenow]="item.percent"
                aria-valuemin="0"
                aria-valuemax="100"
              >
                <div class="h-full rounded-full" [class]="color(i)" [style.width.%]="item.percent"></div>
              </div>
            </li>
          }
        </ul>
      }
    </section>
  `,
})
export class CategoryChart {
  readonly data = input.required<CategoryTotal[]>();
  protected readonly money = formatBRL;
  protected color(index: number): string {
    return COLORS[index % COLORS.length];
  }
}
