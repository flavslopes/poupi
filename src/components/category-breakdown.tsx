import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { getCategory } from '@/constants/categories';
import { ProgressBar } from '@/components/ui/progress-bar';
import { colors, fontSize, radius, spacing } from '@/theme';
import { formatCurrency, formatPercent } from '@/utils/format';

interface CategoryBreakdownProps {
  data: { categoryId: string; total: number; share: number }[];
  limit?: number;
}

/** Ranking de gastos do mês por categoria. */
export function CategoryBreakdown({ data, limit = 5 }: CategoryBreakdownProps) {
  const items = data.slice(0, limit);

  if (items.length === 0) {
    return <Text style={styles.empty}>Sem gastos registrados neste mês.</Text>;
  }

  return (
    <View style={styles.list}>
      {items.map((item) => {
        const category = getCategory(item.categoryId);
        return (
          <View key={item.categoryId} style={styles.row}>
            <View style={[styles.icon, { backgroundColor: `${category.color}1A` }]}>
              <Ionicons
                name={category.icon as keyof typeof Ionicons.glyphMap}
                size={18}
                color={category.color}
              />
            </View>

            <View style={styles.content}>
              <View style={styles.labels}>
                <Text style={styles.label} numberOfLines={1}>
                  {category.label}
                </Text>
                <Text style={styles.value}>{formatCurrency(item.total)}</Text>
              </View>
              <ProgressBar
                value={item.share}
                height={7}
                color={category.color}
                trackColor={colors.divider}
              />
            </View>

            <Text style={styles.share}>{formatPercent(item.share)}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  icon: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    gap: spacing.xs + 2,
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  label: {
    flex: 1,
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.ink,
  },
  value: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.inkSoft,
  },
  share: {
    width: 42,
    textAlign: 'right',
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: colors.muted,
  },
  empty: {
    fontSize: fontSize.sm,
    color: colors.muted,
  },
});
