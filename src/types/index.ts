export type TransactionType = 'income' | 'expense';

export interface User {
  id: string;
  name: string;
  email: string;
  /** Renda mensal informada no cadastro (opcional). */
  monthlyIncome?: number;
  createdAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  /** Sempre positivo. O sinal vem do `type`. */
  amount: number;
  categoryId: string;
  description: string;
  /** ISO date (YYYY-MM-DD). */
  date: string;
  createdAt: string;
}

export interface Goal {
  id: string;
  userId: string;
  title: string;
  targetAmount: number;
  savedAmount: number;
  /** ISO date (YYYY-MM-DD) opcional. */
  deadline?: string;
  icon: string;
  color: string;
  createdAt: string;
  completedAt?: string;
}

export interface Category {
  id: string;
  label: string;
  icon: string;
  color: string;
  type: TransactionType;
}

export interface MonthSummary {
  income: number;
  expense: number;
  balance: number;
  savingsRate: number;
}

export interface CategoryBudget {
  /** ID da categoria de despesa. */
  categoryId: string;
  /** Limite mensal em reais. */
  limit: number;
}
