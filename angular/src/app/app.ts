import { Component, computed, inject, signal } from '@angular/core';
import { CategoryChart } from './components/category-chart';
import { MonthlyChart } from './components/monthly-chart';
import { SummaryCards } from './components/summary-cards';
import { TransactionForm } from './components/transaction-form';
import { TransactionList } from './components/transaction-list';
import { monthKey, monthLabel, todayISO } from './core/format';
import { ALL_CATEGORIES, Filters, Transaction } from './core/models';
import {
  availableMonths,
  expensesByCategory,
  filterTransactions,
  monthlyTotals,
  summarize,
} from './core/stats';
import { TransactionStore } from './transaction-store';

@Component({
  selector: 'app-root',
  imports: [SummaryCards, TransactionForm, TransactionList, CategoryChart, MonthlyChart],
  templateUrl: './app.html',
})
export class App {
  private readonly store = inject(TransactionStore);

  protected readonly today = todayISO();
  protected readonly currentMonth = monthKey(this.today);
  protected readonly categories = ALL_CATEGORIES;
  protected readonly monthLabel = monthLabel;

  protected readonly filters = signal<Filters>({ month: this.currentMonth, category: 'all' });
  protected readonly editing = signal<Transaction | null>(null);
  protected readonly message = signal('');

  private readonly transactions = this.store.transactions;
  protected readonly months = computed(() => availableMonths(this.transactions(), this.currentMonth));
  protected readonly visible = computed(() => filterTransactions(this.transactions(), this.filters()));
  private readonly ofMonth = computed(() =>
    filterTransactions(this.transactions(), { month: this.filters().month, category: 'all' }),
  );
  protected readonly summary = computed(() => summarize(this.ofMonth()));
  protected readonly byCategory = computed(() => expensesByCategory(this.ofMonth()));
  protected readonly byMonth = computed(() => {
    const month = this.filters().month;
    return monthlyTotals(this.transactions(), month === 'all' ? this.currentMonth : month);
  });
  protected readonly periodLabel = computed(() => {
    const month = this.filters().month;
    return month === 'all' ? 'todos os meses' : monthLabel(month);
  });

  protected setFilter(field: keyof Filters, event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.filters.update((current) => ({ ...current, [field]: value }));
  }

  protected save(data: Omit<Transaction, 'id'>): void {
    const editing = this.editing();
    if (editing) {
      this.store.update(editing.id, data);
      this.editing.set(null);
      this.message.set('Lançamento atualizado.');
    } else {
      this.store.add(data);
      this.message.set(`"${data.description}" adicionado.`);
    }
  }

  protected remove(transaction: Transaction): void {
    this.store.remove(transaction.id);
    if (this.editing()?.id === transaction.id) this.editing.set(null);
    this.message.set(`"${transaction.description}" excluído.`);
  }
}
