import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Dindim } from '@/components/dindim';
import { useColors } from '@/contexts/theme-context';
import { colors, fontSize, radius, shadow, spacing } from '@/theme';
import type { MonthSummary } from '@/types';
import { monthLabel } from '@/utils/date';
import { formatCurrency } from '@/utils/format';

interface BalanceCardProps {
  summary: MonthSummary;
  month: string;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  hidden?: boolean;
  onToggleHidden?: () => void;
}

/** Cartão principal do início: saldo do mês + entradas e saídas. */
export function BalanceCard({
  summary,
  month,
  onPrevMonth,
  onNextMonth,
  hidden = false,
  onToggleHidden,
}: BalanceCardProps) {
  const colors = useColors();
  const value = hidden ? '••••••' : formatCurrency(summary.balance);

  return (
    <View style={styles.card}>
      <View style={styles.monthRow}>
        <Pressable onPress={onPrevMonth} hitSlop={10} accessibilityLabel="Mês anterior">
          <Ionicons name="chevron-back" size={20} color={colors.white} />
        </Pressable>
        <Text style={styles.month}>{monthLabel(month)}</Text>
        <Pressable onPress={onNextMonth} hitSlop={10} accessibilityLabel="Próximo mês">
          <Ionicons name="chevron-forward" size={20} color={colors.white} />
        </Pressable>
      </View>

      <View style={styles.balanceRow}>
        <View style={styles.balanceTexts}>
          <View style={styles.labelRow}>
            <Text style={styles.label}>Saldo do mês</Text>
            {onToggleHidden && (
              <Pressable
                onPress={onToggleHidden}
                hitSlop={10}
                accessibilityLabel={hidden ? 'Mostrar valores' : 'Ocultar valores'}>
                <Ionicons
                  name={hidden ? 'eye-off-outline' : 'eye-outline'}
                  size={18}
                  color="rgba(255,255,255,0.85)"
                />
              </Pressable>
            )}
          </View>
          <Text style={styles.balance} numberOfLines={1} adjustsFontSizeToFit>
            {value}
          </Text>
        </View>
        <View style={styles.dindimBadge}>
          <Dindim pose="coin" size={84} animated={false} style={{ transform: [{ translateX: -3 }] }} />
        </View>
      </View>

      <View style={styles.footer}>
        <Tile
          icon="arrow-down-circle"
          label="Recebi"
          value={hidden ? '••••' : formatCurrency(summary.income)}
        />
        <View style={styles.separator} />
        <Tile
          icon="arrow-up-circle"
          label="Gastei"
          value={hidden ? '••••' : formatCurrency(summary.expense)}
        />
      </View>
    </View>
  );
}

function Tile({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  const colors = useColors();
  return (
    <View style={styles.tile}>
      <View style={styles.tileHeader}>
        <Ionicons name={icon} size={16} color={colors.white} />
        <Text style={styles.tileLabel}>{label}</Text>
      </View>
      <Text style={styles.tileValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.greenDark,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.lg,
    elevation: 3,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  dindimBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: radius.pill,
    width: 90,
    height: 90,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    alignSelf: 'center',
    gap: spacing.lg,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: radius.pill,
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.md,
  },
  month: {
    color: colors.white,
    fontSize: fontSize.sm,
    fontWeight: '700',
    minWidth: 120,
    textAlign: 'center',
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  balanceTexts: {
    flex: 1,
    gap: spacing.xs,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  label: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  balance: {
    color: colors.white,
    fontSize: fontSize.display,
    fontWeight: '800',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  separator: {
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: 'rgba(255,255,255,0.28)',
    marginHorizontal: spacing.md,
  },
  tile: {
    flex: 1,
    gap: 2,
  },
  tileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
  },
  tileLabel: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: fontSize.xs,
    fontWeight: '600',
  },
  tileValue: {
    color: colors.white,
    fontSize: fontSize.lg,
    fontWeight: '800',
  },
});
