import type { Category } from '@/types';
import { colors } from '@/theme/colors';

/** Ícones do conjunto Ionicons (@expo/vector-icons). */
export const EXPENSE_CATEGORIES: Category[] = [
  { id: 'alimentacao', label: 'Alimentação', icon: 'fast-food', color: '#E5533D', type: 'expense' },
  { id: 'mercado', label: 'Mercado', icon: 'cart', color: '#E08A2E', type: 'expense' },
  { id: 'moradia', label: 'Moradia', icon: 'home', color: '#3E7BB6', type: 'expense' },
  { id: 'transporte', label: 'Transporte', icon: 'bus', color: '#6C63C7', type: 'expense' },
  { id: 'saude', label: 'Saúde', icon: 'medkit', color: '#2FA69B', type: 'expense' },
  { id: 'educacao', label: 'Educação', icon: 'school', color: '#4C7BE5', type: 'expense' },
  { id: 'lazer', label: 'Lazer', icon: 'game-controller', color: '#C74BA5', type: 'expense' },
  { id: 'compras', label: 'Compras', icon: 'bag-handle', color: '#D4A017', type: 'expense' },
  { id: 'contas', label: 'Contas', icon: 'receipt', color: '#7C8C83', type: 'expense' },
  { id: 'metas', label: 'Metas / Poupança', icon: 'flag', color: '#2FA69B', type: 'expense' },
  { id: 'outros-gastos', label: 'Outros', icon: 'ellipsis-horizontal', color: '#8A8A8A', type: 'expense' },
];

export const INCOME_CATEGORIES: Category[] = [
  { id: 'salario', label: 'Salário', icon: 'briefcase', color: colors.green, type: 'income' },
  { id: 'freelance', label: 'Freelance', icon: 'laptop', color: '#3FA14A', type: 'income' },
  { id: 'vendas', label: 'Vendas', icon: 'pricetag', color: '#6BAF3D', type: 'income' },
  { id: 'investimentos', label: 'Investimentos', icon: 'trending-up', color: '#2E7D32', type: 'income' },
  { id: 'presente', label: 'Presente', icon: 'gift', color: colors.yellowDark, type: 'income' },
  { id: 'outras-receitas', label: 'Outras', icon: 'add-circle', color: '#7C8C83', type: 'income' },
];

export const ALL_CATEGORIES = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];

export function categoriesByType(type: Category['type']): Category[] {
  return type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

export function getCategory(id: string): Category {
  return (
    ALL_CATEGORIES.find((category) => category.id === id) ?? {
      id,
      label: 'Outros',
      icon: 'ellipsis-horizontal',
      color: colors.muted,
      type: 'expense',
    }
  );
}

/** Ícones sugeridos ao criar uma meta. */
export const GOAL_ICONS: { icon: string; label: string }[] = [
  { icon: 'airplane', label: 'Viagem' },
  { icon: 'car-sport', label: 'Carro' },
  { icon: 'home', label: 'Casa' },
  { icon: 'phone-portrait', label: 'Eletrônico' },
  { icon: 'school', label: 'Estudos' },
  { icon: 'medkit', label: 'Saúde' },
  { icon: 'shield-checkmark', label: 'Reserva' },
  { icon: 'gift', label: 'Presente' },
  { icon: 'heart', label: 'Sonho' },
  { icon: 'wallet', label: 'Guardar' },
];

export const GOAL_COLORS = [
  colors.green,
  colors.yellowDark,
  '#3E7BB6',
  '#C74BA5',
  '#2FA69B',
  '#E08A2E',
];
