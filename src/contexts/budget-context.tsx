import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { useAuth } from '@/contexts/auth-context';
import type { CategoryBudget } from '@/types';

// ─── Context ─────────────────────────────────────────────────────────────────

interface BudgetContextValue {
  budgets: CategoryBudget[];
  setBudget: (categoryId: string, limit: number) => Promise<void>;
  removeBudget: (categoryId: string) => Promise<void>;
  getBudget: (categoryId: string) => CategoryBudget | undefined;
  /** Retorna IDs de categorias que ultrapassaram 90% do limite. */
  checkAlerts: (expenses: { categoryId: string; total: number }[]) => string[];
}

const BudgetContext = createContext<BudgetContextValue | null>(null);

const budgetsKey = (userId: string) => `@poupi/budgets/${userId}`;

export function BudgetProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [budgets, setBudgets] = useState<CategoryBudget[]>([]);

  // Carrega budgets do usuário logado
  useEffect(() => {
    if (!userId) {
      setBudgets([]);
      return;
    }
    AsyncStorage.getItem(budgetsKey(userId)).then((raw) => {
      if (raw) setBudgets(JSON.parse(raw) as CategoryBudget[]);
    });
  }, [userId]);

  const persist = useCallback(
    async (next: CategoryBudget[]) => {
      setBudgets(next);
      if (userId) await AsyncStorage.setItem(budgetsKey(userId), JSON.stringify(next));
    },
    [userId],
  );

  const setBudget = useCallback(
    async (categoryId: string, limit: number) => {
      const next = budgets.filter((b) => b.categoryId !== categoryId);
      if (limit > 0) next.push({ categoryId, limit });
      await persist(next);
    },
    [budgets, persist],
  );

  const removeBudget = useCallback(
    async (categoryId: string) => {
      await persist(budgets.filter((b) => b.categoryId !== categoryId));
    },
    [budgets, persist],
  );

  const getBudget = useCallback(
    (categoryId: string) => budgets.find((b) => b.categoryId === categoryId),
    [budgets],
  );

  const checkAlerts = useCallback(
    (expenses: { categoryId: string; total: number }[]): string[] => {
      const alerts: string[] = [];
      for (const { categoryId, total } of expenses) {
        const budget = budgets.find((b) => b.categoryId === categoryId);
        if (!budget || budget.limit <= 0) continue;
        const pct = (total / budget.limit) * 100;
        if (pct >= 90) alerts.push(categoryId);
      }
      return alerts;
    },
    [budgets],
  );

  const value = useMemo<BudgetContextValue>(
    () => ({ budgets, setBudget, removeBudget, getBudget, checkAlerts }),
    [budgets, setBudget, removeBudget, getBudget, checkAlerts],
  );

  return <BudgetContext.Provider value={value}>{children}</BudgetContext.Provider>;
}

export function useBudget(): BudgetContextValue {
  const context = useContext(BudgetContext);
  if (!context) throw new Error('useBudget precisa estar dentro de <BudgetProvider>.');
  return context;
}
