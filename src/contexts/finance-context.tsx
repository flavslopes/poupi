import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { useAuth } from '@/contexts/auth-context';
import { StorageKeys, readJSON, writeJSON } from '@/services/storage';
import type { Goal, MonthSummary, Transaction } from '@/types';
import { monthKey } from '@/utils/date';
import { createId } from '@/utils/id';
import {
  checkBudgetAlert,
  scheduleGoalDeadlineAlert,
  cancelGoalDeadlineAlert,
} from '@/services/notifications';

interface FinanceContextValue {
  loading: boolean;
  transactions: Transaction[];
  goals: Goal[];
  /** Mês selecionado no formato YYYY-MM. */
  selectedMonth: string;
  setSelectedMonth: (month: string) => void;
  monthTransactions: Transaction[];
  summary: MonthSummary;
  totalSaved: number;
  addTransaction: (
    input: Omit<Transaction, 'id' | 'userId' | 'createdAt'>,
  ) => Promise<Transaction | null>;
  updateTransaction: (id: string, patch: Partial<Transaction>) => Promise<void>;
  removeTransaction: (id: string) => Promise<void>;
  addGoal: (
    input: Omit<Goal, 'id' | 'userId' | 'createdAt' | 'savedAmount'> & { savedAmount?: number },
  ) => Promise<Goal | null>;
  updateGoal: (id: string, patch: Partial<Goal>) => Promise<void>;
  removeGoal: (id: string) => Promise<void>;
  depositToGoal: (id: string, amount: number) => Promise<void>;
  expensesByCategory: (month?: string) => { categoryId: string; total: number; share: number }[];
  monthlyHistory: (months: number) => { month: string; income: number; expense: number }[];
}

const emptySummary: MonthSummary = { income: 0, expense: 0, balance: 0, savingsRate: 0 };

const FinanceContext = createContext<FinanceContextValue | null>(null);

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(() => monthKey());

  // Carrega os dados do usuário logado (e limpa ao sair).
  useEffect(() => {
    let active = true;

    async function load() {
      if (!user) {
        setTransactions([]);
        setGoals([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      const [storedTransactions, storedGoals] = await Promise.all([
        readJSON<Transaction[]>(StorageKeys.transactions(user.id), []),
        readJSON<Goal[]>(StorageKeys.goals(user.id), []),
      ]);
      if (!active) return;
      setTransactions(storedTransactions);
      setGoals(storedGoals);
      setLoading(false);
    }

    load();
    return () => {
      active = false;
    };
  }, [user]);


  const persistTransactions = useCallback(
    async (next: Transaction[]) => {
      setTransactions(next);
      if (user) await writeJSON(StorageKeys.transactions(user.id), next);
    },
    [user],
  );

  const persistGoals = useCallback(
    async (next: Goal[]) => {
      setGoals(next);
      if (user) await writeJSON(StorageKeys.goals(user.id), next);
    },
    [user],
  );

  const addTransaction = useCallback<FinanceContextValue['addTransaction']>(
    async (input) => {
      if (!user) return null;
      const transaction: Transaction = {
        ...input,
        id: createId('t'),
        userId: user.id,
        createdAt: new Date().toISOString(),
      };
      await persistTransactions([transaction, ...transactions]);
      return transaction;
    },
    [persistTransactions, transactions, user],
  );

  const updateTransaction = useCallback<FinanceContextValue['updateTransaction']>(
    async (id, patch) => {
      await persistTransactions(
        transactions.map((item) => (item.id === id ? { ...item, ...patch } : item)),
      );
    },
    [persistTransactions, transactions],
  );

  const removeTransaction = useCallback<FinanceContextValue['removeTransaction']>(
    async (id) => {
      await persistTransactions(transactions.filter((item) => item.id !== id));
    },
    [persistTransactions, transactions],
  );

  const addGoal = useCallback<FinanceContextValue['addGoal']>(
    async (input) => {
      if (!user) return null;
      const goal: Goal = {
        savedAmount: 0,
        ...input,
        id: createId('g'),
        userId: user.id,
        createdAt: new Date().toISOString(),
      };
      await persistGoals([goal, ...goals]);
      if (goal.deadline) {
        scheduleGoalDeadlineAlert(goal).catch(() => {});
      }
      return goal;
    },
    [goals, persistGoals, user],
  );

  const updateGoal = useCallback<FinanceContextValue['updateGoal']>(
    async (id, patch) => {
      const nextGoals = goals.map((goal) => {
        if (goal.id !== id) return goal;
        const updated = { ...goal, ...patch };
        if (updated.deadline && updated.deadline !== goal.deadline) {
          scheduleGoalDeadlineAlert(updated).catch(() => {});
        }
        return updated;
      });
      await persistGoals(nextGoals);
    },
    [goals, persistGoals],
  );

  const removeGoal = useCallback<FinanceContextValue['removeGoal']>(
    async (id) => {
      await persistGoals(goals.filter((goal) => goal.id !== id));
      cancelGoalDeadlineAlert(id).catch(() => {});
    },
    [goals, persistGoals],
  );

  const depositToGoal = useCallback<FinanceContextValue['depositToGoal']>(
    async (id, amount) => {
      await persistGoals(
        goals.map((goal) => {
          if (goal.id !== id) return goal;
          const savedAmount = Math.max(0, goal.savedAmount + amount);
          const reached = savedAmount >= goal.targetAmount;
          if (reached) {
            cancelGoalDeadlineAlert(goal.id).catch(() => {});
          }
          return {
            ...goal,
            savedAmount,
            completedAt: reached ? (goal.completedAt ?? new Date().toISOString()) : undefined,
          };
        }),
      );
    },
    [goals, persistGoals],
  );

  const monthTransactions = useMemo(
    () =>
      transactions
        .filter((item) => item.date.startsWith(selectedMonth))
        .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)),
    [transactions, selectedMonth],
  );

  const summary = useMemo<MonthSummary>(() => {
    if (monthTransactions.length === 0) return emptySummary;
    const income = monthTransactions
      .filter((item) => item.type === 'income')
      .reduce((total, item) => total + item.amount, 0);
    const expense = monthTransactions
      .filter((item) => item.type === 'expense')
      .reduce((total, item) => total + item.amount, 0);
    const balance = income - expense;
    return {
      income,
      expense,
      balance,
      savingsRate: income > 0 ? Math.max(0, (balance / income) * 100) : 0,
    };
  }, [monthTransactions]);

  // Alerta de orçamento automático ao atualizar gastos do mês selecionado
  useEffect(() => {
    if (user && summary.expense > 0) {
      checkBudgetAlert(summary, user, selectedMonth).catch(() => {});
    }
  }, [summary, user, selectedMonth]);

  const totalSaved = useMemo(
    () => goals.reduce((total, goal) => total + goal.savedAmount, 0),
    [goals],
  );

  const expensesByCategory = useCallback<FinanceContextValue['expensesByCategory']>(
    (month = selectedMonth) => {
      const expenses = transactions.filter(
        (item) => item.type === 'expense' && item.date.startsWith(month),
      );
      const total = expenses.reduce((sum, item) => sum + item.amount, 0);
      const grouped = new Map<string, number>();
      for (const item of expenses) {
        grouped.set(item.categoryId, (grouped.get(item.categoryId) ?? 0) + item.amount);
      }
      return [...grouped.entries()]
        .map(([categoryId, categoryTotal]) => ({
          categoryId,
          total: categoryTotal,
          share: total > 0 ? (categoryTotal / total) * 100 : 0,
        }))
        .sort((a, b) => b.total - a.total);
    },
    [selectedMonth, transactions],
  );

  const monthlyHistory = useCallback<FinanceContextValue['monthlyHistory']>(
    (months) => {
      const result: { month: string; income: number; expense: number }[] = [];
      const [year, month] = selectedMonth.split('-').map(Number);
      for (let offset = months - 1; offset >= 0; offset -= 1) {
        const date = new Date(year, month - 1 - offset, 1);
        const key = monthKey(date);
        const inMonth = transactions.filter((item) => item.date.startsWith(key));
        result.push({
          month: key,
          income: inMonth
            .filter((item) => item.type === 'income')
            .reduce((total, item) => total + item.amount, 0),
          expense: inMonth
            .filter((item) => item.type === 'expense')
            .reduce((total, item) => total + item.amount, 0),
        });
      }
      return result;
    },
    [selectedMonth, transactions],
  );

  const value = useMemo<FinanceContextValue>(
    () => ({
      loading,
      transactions,
      goals,
      selectedMonth,
      setSelectedMonth,
      monthTransactions,
      summary,
      totalSaved,
      addTransaction,
      updateTransaction,
      removeTransaction,
      addGoal,
      updateGoal,
      removeGoal,
      depositToGoal,
      expensesByCategory,
      monthlyHistory,
    }),
    [
      loading,
      transactions,
      goals,
      selectedMonth,
      monthTransactions,
      summary,
      totalSaved,
      addTransaction,
      updateTransaction,
      removeTransaction,
      addGoal,
      updateGoal,
      removeGoal,
      depositToGoal,
      expensesByCategory,
      monthlyHistory,
    ],
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance(): FinanceContextValue {
  const context = useContext(FinanceContext);
  if (!context) throw new Error('useFinance precisa estar dentro de <FinanceProvider>.');
  return context;
}
