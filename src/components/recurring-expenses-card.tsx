import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/ui/card';
import { colors, fontSize, radius, spacing } from '@/theme';
import { formatCurrency } from '@/utils/format';

interface RecurringItem {
  id: string;
  name: string;
  amount: number;
  category: string;
  icon: keyof typeof Ionicons.glyphMap;
  paid: boolean;
}

const DEFAULT_RECURRING: RecurringItem[] = [
  { id: '1', name: 'Assinaturas (Streaming/Música)', amount: 55.9, category: 'Lazer', icon: 'tv-outline', paid: true },
  { id: '2', name: 'Internet & Celular', amount: 119.9, category: 'Contas', icon: 'wifi-outline', paid: true },
  { id: '3', name: 'Academia / Esporte', amount: 89.9, category: 'Saúde', icon: 'fitness-outline', paid: false },
];

export function RecurringExpensesCard() {
  const [items, setItems] = useState<RecurringItem[]>(DEFAULT_RECURRING);

  const monthlyTotal = items.reduce((sum, item) => sum + item.amount, 0);
  const annualTotal = monthlyTotal * 12;

  function togglePaid(id: string) {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, paid: !item.paid } : item)),
    );
  }

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={styles.iconBadge}>
          <Ionicons name="repeat-outline" size={20} color={colors.greenDeep} />
        </View>
        <View style={styles.headerTexts}>
          <Text style={styles.title}>Assinaturas & Contas Fixas</Text>
          <Text style={styles.subtitle}>Acompanhe seus gastos recorrentes</Text>
        </View>
      </View>

      {/* Projeção Anual */}
      <View style={styles.annualBanner}>
        <Ionicons name="alert-circle-outline" size={20} color={colors.yellowDark} />
        <View style={styles.annualTexts}>
          <Text style={styles.annualTitle}>Impacto Anual Acumulado</Text>
          <Text style={styles.annualValue}>
            {formatCurrency(annualTotal)} <Text style={styles.annualSub}>/ ano em fixos</Text>
          </Text>
        </View>
      </View>

      {/* Lista de Recorrentes */}
      <View style={styles.itemsList}>
        {items.map((item) => (
          <Pressable
            key={item.id}
            style={[styles.itemRow, item.paid && styles.itemRowPaid]}
            onPress={() => togglePaid(item.id)}>
            <View style={styles.itemLeft}>
              <View style={[styles.itemIcon, item.paid && styles.itemIconPaid]}>
                <Ionicons
                  name={item.paid ? 'checkmark-circle' : item.icon}
                  size={20}
                  color={item.paid ? colors.green : colors.muted}
                />
              </View>
              <View>
                <Text style={[styles.itemName, item.paid && styles.itemNamePaid]}>
                  {item.name}
                </Text>
                <Text style={styles.itemCategory}>{item.category}</Text>
              </View>
            </View>
            <Text style={[styles.itemAmount, item.paid && styles.itemAmountPaid]}>
              {formatCurrency(item.amount)}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.hint}>💡 Toque em um item para marcar como pago no mês.</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: colors.greenSoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.greenBorder,
  },
  headerTexts: {
    flex: 1,
  },
  title: {
    fontSize: fontSize.md,
    fontWeight: '800',
    color: colors.ink,
  },
  subtitle: {
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  annualBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.yellowSoft,
    borderColor: colors.yellowBorder,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  annualTexts: {
    flex: 1,
  },
  annualTitle: {
    fontSize: fontSize.xs,
    color: colors.muted,
    fontWeight: '600',
  },
  annualValue: {
    fontSize: fontSize.md,
    fontWeight: '800',
    color: colors.ink,
  },
  annualSub: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.muted,
  },
  itemsList: {
    gap: spacing.xs,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
  },
  itemRowPaid: {
    opacity: 0.7,
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  itemIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemIconPaid: {
    backgroundColor: colors.greenSoft,
  },
  itemName: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.ink,
  },
  itemNamePaid: {
    textDecorationLine: 'line-through',
    color: colors.muted,
  },
  itemCategory: {
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  itemAmount: {
    fontSize: fontSize.sm,
    fontWeight: '800',
    color: colors.expense,
  },
  itemAmountPaid: {
    color: colors.muted,
  },
  hint: {
    fontSize: fontSize.xs,
    color: colors.muted,
    textAlign: 'center',
    marginTop: 4,
  },
});
