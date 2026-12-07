import { Injectable, signal } from '@angular/core';
import { Transaction } from './core/models';
import { createId, loadTransactions, saveTransactions } from './core/storage';

@Injectable({ providedIn: 'root' })
export class TransactionStore {
  private readonly list = signal<Transaction[]>(loadTransactions());
  readonly transactions = this.list.asReadonly();

  add(data: Omit<Transaction, 'id'>): void {
    this.commit([...this.list(), { ...data, id: createId() }]);
  }

  update(id: string, data: Omit<Transaction, 'id'>): void {
    this.commit(this.list().map((t) => (t.id === id ? { ...data, id } : t)));
  }

  remove(id: string): void {
    this.commit(this.list().filter((t) => t.id !== id));
  }

  private commit(next: Transaction[]): void {
    this.list.set(next);
    saveTransactions(next);
  }
}
