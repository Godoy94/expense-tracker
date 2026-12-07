import { useEffect, useState } from 'react'
import type { Transaction } from '../lib/models'
import { createId, loadTransactions, saveTransactions } from '../lib/storage'

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>(() => loadTransactions())

  useEffect(() => {
    saveTransactions(transactions)
  }, [transactions])

  function add(data: Omit<Transaction, 'id'>) {
    setTransactions((list) => [...list, { ...data, id: createId() }])
  }

  function update(id: string, data: Omit<Transaction, 'id'>) {
    setTransactions((list) => list.map((t) => (t.id === id ? { ...data, id } : t)))
  }

  function remove(id: string) {
    setTransactions((list) => list.filter((t) => t.id !== id))
  }

  return { transactions, add, update, remove }
}
