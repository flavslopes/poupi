import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/ui/card';
import { ProgressBar } from '@/components/ui/progress-bar';
import { colors, fontSize, radius, spacing } from '@/theme';
import type { Goal } from '@/types';
import { formatDate, isPast, monthsUntil } from '@/utils/date';
import { formatCurrency } from '@/utils/format';

interface GoalCardProps {
  goal: Goal;
  onPress?: () => void;
  onDeposit?: (goal: Goal) => void;
  compact?: boolean;
}

export function GoalCard({ goal, onPress, onDeposit, compact = false }: GoalCardProps) {
  const percent = goal.targetAmount > 0 ? (goal.savedAmount / goal.targetAmount) * 100 : 0;
  const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);
  const done = remaining === 0;
  const monthly = goal.deadline && !done ? remaining / monthsUntil(goal.deadline) : null;
  const late = goal.deadline ? isPast(goal.deadline) && !done : false;

  return (
    <Pressable onPress={onPress} accessibilityRole="button">
      {({ pressed }) => (
        <Card style={[styles.card, pressed && styles.pressed]} tone={done ? 'green' : 'white'}>
          <View style={styles.header}>
            <View style={[styles.icon, { backgroundColor: `${goal.color}1A` }]}>
              <Ionicons
                name={goal.icon as keyof typeof Ionicons.glyphMap}
                size={22}
                color={goal.color}
              />
            </View>

            <View style={styles.headerTexts}>
              <Text style={styles.title} numberOfLines={1}>
                {goal.title}
              </Text>
              <Text style={styles.subtitle} numberOfLines={1}>
                {formatCurrency(goal.savedAmount)} de {formatCurrency(goal.targetAmount)}
              </Text>
            </View>

            <View style={styles.headerActions}>
              {!done && onDeposit && (
                <Pressable
                  style={styles.depositChip}
                  onPress={(e) => {
                    e.stopPropagation?.();
                    onDeposit(goal);
                  }}>
                  <Ionicons name="add" size={14} color={colors.greenDeep} />
                  <Text style={styles.depositChipText}>Guardar</Text>
                </Pressable>
              )}
              <View style={[styles.badge, done && styles.badgeDone]}>
                <Text style={[styles.badgeText, done && styles.badgeTextDone]}>
                  {Math.min(100, Math.round(percent))}%
                </Text>
              </View>
            </View>
          </View>

          <ProgressBar value={percent} color={done ? colors.green : goal.color} />

          {!compact && (
            <View style={styles.footer}>
              {done ? (
                <Text style={styles.done}>Meta concluída! 🎉</Text>
              ) : (
                <Text style={styles.remaining}>Faltam {formatCurrency(remaining)}</Text>
              )}

              {goal.deadline && !done && (
                <Text style={[styles.deadline, late && styles.late]}>
                  {late ? 'Prazo vencido · ' : 'Até '}
                  {formatDate(goal.deadline)}
                </Text>
              )}
            </View>
          )}

          {!compact && monthly !== null && !late && (
            <View style={styles.hint}>
              <Ionicons name="bulb-outline" size={14} color={colors.yellowDark} />
              <Text style={styles.hintText}>
                Guarde {formatCurrency(monthly)} por mês para chegar no prazo.
              </Text>
            </View>
          )}
        </Card>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  pressed: {
    opacity: 0.75,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  icon: {
    width: 46,
    height: 46,
    borderRadius: radius.md + 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTexts: {
    flex: 1,
    gap: 2,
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  depositChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: colors.greenSoft,
    borderRadius: radius.pill,
    paddingVertical: 4,
    paddingHorizontal: spacing.sm,
    borderWidth: 1,
    borderColor: colors.greenBorder,
  },
  depositChipText: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: colors.greenDeep,
  },
  badge: {
    backgroundColor: colors.yellowSoft,
    borderRadius: radius.pill,
    paddingVertical: 4,
    paddingHorizontal: spacing.md,
  },
  badgeDone: {
    backgroundColor: colors.green,
  },
  badgeText: {
    fontSize: fontSize.xs,
    fontWeight: '800',
    color: colors.yellowDark,
  },
  badgeTextDone: {
    color: colors.white,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  remaining: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.inkSoft,
  },
  done: {
    fontSize: fontSize.sm,
    fontWeight: '800',
    color: colors.greenDark,
  },
  deadline: {
    fontSize: fontSize.xs,
    color: colors.muted,
    fontWeight: '600',
  },
  late: {
    color: colors.expense,
  },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    backgroundColor: colors.yellowSoft,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  hintText: {
    flex: 1,
    fontSize: fontSize.xs,
    color: colors.inkSoft,
    fontWeight: '600',
  },
});
