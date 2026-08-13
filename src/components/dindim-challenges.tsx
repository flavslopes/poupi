import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Dindim } from '@/components/dindim';
import { Card } from '@/components/ui/card';
import { colors, fontSize, radius, spacing } from '@/theme';

interface Challenge {
  id: string;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  badge: string;
  completed: boolean;
}

const INITIAL_CHALLENGES: Challenge[] = [
  {
    id: 'c1',
    title: 'Pague a si mesmo primeiro',
    description: 'Guarde pelo menos 10% da sua receita mensal em uma meta.',
    icon: 'wallet-outline',
    badge: '🥇 Poupador Master',
    completed: true,
  },
  {
    id: 'c2',
    title: 'Semana do Cafézinho em Casa',
    description: 'Evite gastos pequenos diários em cafeteria durante 7 dias.',
    icon: 'cafe-outline',
    badge: '☕ Mestre da Cozinha',
    completed: false,
  },
  {
    id: 'c3',
    title: 'Semana Sem Delivery',
    description: 'Prepare suas próprias refeições por 1 semana sem pedir aplicativo.',
    icon: 'fast-food-outline',
    badge: '🍳 Chef Econômico',
    completed: false,
  },
  {
    id: 'c4',
    title: 'Primeira Meta Criada',
    description: 'Defina um sonho ou objetivo financeiro no Poupi.',
    icon: 'flag-outline',
    badge: '🎯 Focado nos Sonhos',
    completed: true,
  },
];

export function DindimChallengesCard() {
  const [challenges, setChallenges] = useState<Challenge[]>(INITIAL_CHALLENGES);

  const completedCount = challenges.filter((c) => c.completed).length;

  function toggleChallenge(id: string) {
    setChallenges((prev) =>
      prev.map((c) => (c.id === id ? { ...c, completed: !c.completed } : c)),
    );
  }

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={styles.iconBadge}>
          <Ionicons name="trophy-outline" size={20} color={colors.yellowDark} />
        </View>
        <View style={styles.headerTexts}>
          <Text style={styles.title}>Desafios do Dindim 🏆</Text>
          <Text style={styles.subtitle}>Conquiste hábitos para economizar mais</Text>
        </View>
        <View style={styles.scoreBadge}>
          <Text style={styles.scoreText}>
            {completedCount}/{challenges.length}
          </Text>
        </View>
      </View>

      <View style={styles.challengesList}>
        {challenges.map((c) => (
          <Pressable
            key={c.id}
            style={[styles.item, c.completed && styles.itemCompleted]}
            onPress={() => toggleChallenge(c.id)}>
            <View style={styles.itemHeader}>
              <View style={[styles.badgeIcon, c.completed && styles.badgeIconCompleted]}>
                <Ionicons
                  name={c.completed ? 'checkmark-circle' : c.icon}
                  size={20}
                  color={c.completed ? colors.green : colors.muted}
                />
              </View>
              <View style={styles.itemTitleContainer}>
                <Text style={[styles.itemTitle, c.completed && styles.itemTitleCompleted]}>
                  {c.title}
                </Text>
                <Text style={styles.itemDescription}>{c.description}</Text>
              </View>
            </View>

            {c.completed && (
              <View style={styles.badgeTag}>
                <Text style={styles.badgeTagText}>{c.badge}</Text>
              </View>
            )}
          </Pressable>
        ))}
      </View>

      <View style={styles.footerRow}>
        <Dindim pose="money" size={50} animated={false} />
        <Text style={styles.footerNote}>
          Complete desafios para acumular conquistas e fortalecer seu cofrinho! 🐷✨
        </Text>
      </View>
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
    backgroundColor: colors.yellowSoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.yellowBorder,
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
  scoreBadge: {
    backgroundColor: colors.greenSoft,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.greenBorder,
  },
  scoreText: {
    fontSize: fontSize.xs,
    fontWeight: '800',
    color: colors.greenDeep,
  },
  challengesList: {
    gap: spacing.sm,
  },
  item: {
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  itemCompleted: {
    backgroundColor: colors.greenSoft,
    borderColor: colors.greenBorder,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  badgeIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeIconCompleted: {
    backgroundColor: colors.white,
  },
  itemTitleContainer: {
    flex: 1,
  },
  itemTitle: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.ink,
  },
  itemTitleCompleted: {
    color: colors.greenDeep,
  },
  itemDescription: {
    fontSize: fontSize.xs,
    color: colors.muted,
    marginTop: 2,
    lineHeight: 18,
  },
  badgeTag: {
    alignSelf: 'flex-start',
    backgroundColor: colors.white,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
    marginTop: 2,
  },
  badgeTagText: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: colors.yellowDark,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.yellowSoft,
    padding: spacing.sm,
    borderRadius: radius.md,
  },
  footerNote: {
    flex: 1,
    fontSize: fontSize.xs,
    color: colors.ink,
    fontWeight: '500',
  },
});
