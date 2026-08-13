import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { DindimSays } from '@/components/dindim';
import { GoalCard } from '@/components/goal-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Screen } from '@/components/ui/screen';
import { GOAL_COLORS, GOAL_ICONS } from '@/constants/categories';
import { useFinance } from '@/contexts/finance-context';
import { colors, fontSize, radius, spacing } from '@/theme';
import type { Goal } from '@/types';
import { fromBRDate, maskDate, monthsUntil } from '@/utils/date';
import { formatCurrency, maskCurrencyInput, parseCurrencyInput } from '@/utils/format';

export default function NovaMetaScreen() {
  const router = useRouter();
  const { addGoal } = useFinance();

  const [title, setTitle] = useState('');
  const [targetText, setTargetText] = useState('');
  const [savedText, setSavedText] = useState('');
  const [deadlineText, setDeadlineText] = useState('');
  const [selectedIcon, setSelectedIcon] = useState(GOAL_ICONS[0].icon);
  const [selectedColor, setSelectedColor] = useState(GOAL_COLORS[0]);

  const [errors, setErrors] = useState<{ title?: string; target?: string; deadline?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);

  // Calcula quanto guardar por mês se houver prazo
  const monthlyAdvice = useMemo(() => {
    const target = parseCurrencyInput(targetText);
    const saved = parseCurrencyInput(savedText);
    const remaining = Math.max(0, target - saved);
    const isoDeadline = fromBRDate(deadlineText);

    if (!isoDeadline || remaining <= 0) return null;
    const months = monthsUntil(isoDeadline);
    const amountPerMonth = remaining / months;

    return {
      months,
      amountPerMonth,
      text: `Para alcançar sua meta em ${months} ${months === 1 ? 'mês' : 'meses'}, guarde ${formatCurrency(amountPerMonth)} por mês. 🐷`,
    };
  }, [targetText, savedText, deadlineText]);

  // Meta simulada para o card de prévia
  const previewGoal = useMemo<Goal>(() => {
    const target = parseCurrencyInput(targetText) || 100;
    const saved = parseCurrencyInput(savedText) || 0;
    const isoDeadline = fromBRDate(deadlineText) ?? undefined;

    return {
      id: 'preview',
      userId: '',
      title: title.trim() || 'Sua Meta',
      targetAmount: target,
      savedAmount: Math.min(saved, target),
      deadline: isoDeadline,
      icon: selectedIcon,
      color: selectedColor,
      createdAt: new Date().toISOString(),
    };
  }, [title, targetText, savedText, deadlineText, selectedIcon, selectedColor]);

  function validate() {
    const next: typeof errors = {};
    if (!title.trim()) {
      next.title = 'Dê um nome para a sua meta.';
    }
    const target = parseCurrencyInput(targetText);
    if (!targetText || target <= 0) {
      next.target = 'Informe um valor de objetivo maior que R$ 0,00.';
    }
    if (deadlineText.trim()) {
      const iso = fromBRDate(deadlineText);
      if (!iso) {
        next.deadline = 'Data inválida. Use o formato DD/MM/AAAA.';
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit() {
    if (!validate()) return;
    setLoading(true);
    try {
      const targetAmount = parseCurrencyInput(targetText);
      const savedAmount = savedText ? parseCurrencyInput(savedText) : 0;
      const isoDeadline = deadlineText ? fromBRDate(deadlineText) : undefined;

      await addGoal({
        title: title.trim(),
        targetAmount,
        savedAmount,
        deadline: isoDeadline ?? undefined,
        icon: selectedIcon,
        color: selectedColor,
      });

      router.back();
    } catch (error) {
      setErrors({ form: error instanceof Error ? error.message : 'Erro ao criar meta.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen padded={false}>
      {/* Cabeçalho do modal */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Criar nova meta</Text>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Fechar modal">
          <Ionicons name="close-circle" size={28} color={colors.muted} />
        </Pressable>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {/* Prévia ao vivo da meta */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Prévia da sua meta</Text>
            <GoalCard goal={previewGoal} />
          </View>

          {/* Dica do Dindim */}
          {monthlyAdvice && <DindimSays message={monthlyAdvice.text} pose="front" tone="yellow" />}

          {/* Nome da meta */}
          <Input
            label="Qual é a sua meta?"
            icon="flag-outline"
            placeholder="Ex: Viagem de férias, Trocar de celular..."
            value={title}
            onChangeText={(text) => {
              setTitle(text);
              setErrors((current) => ({ ...current, title: undefined }));
            }}
            error={errors.title}
          />

          {/* Valor Alvo */}
          <Input
            label="Quanto você precisa guardar?"
            icon="cash-outline"
            prefix="R$ "
            placeholder="0,00"
            keyboardType="numeric"
            value={targetText}
            onChangeText={(text) => {
              setTargetText(maskCurrencyInput(text));
              setErrors((current) => ({ ...current, target: undefined }));
            }}
            error={errors.target}
          />

          {/* Valor já guardado */}
          <Input
            label="Já tem algum valor guardado? (opcional)"
            icon="wallet-outline"
            prefix="R$ "
            placeholder="0,00"
            keyboardType="numeric"
            value={savedText}
            onChangeText={(text) => {
              setSavedText(maskCurrencyInput(text));
            }}
          />

          {/* Prazo */}
          <Input
            label="Prazo para conquistar (opcional)"
            icon="calendar-outline"
            placeholder="DD/MM/AAAA"
            keyboardType="numeric"
            value={deadlineText}
            onChangeText={(text) => {
              setDeadlineText(maskDate(text));
              setErrors((current) => ({ ...current, deadline: undefined }));
            }}
            error={errors.deadline}
            hint="Deixe em branco se não tiver data limite."
          />

          {/* Escolha do ícone */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Escolha um ícone</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pickerList}>
              {GOAL_ICONS.map((item) => {
                const selected = item.icon === selectedIcon;
                return (
                  <Pressable
                    key={item.icon}
                    onPress={() => setSelectedIcon(item.icon)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    style={[styles.iconBox, selected && { borderColor: selectedColor, backgroundColor: `${selectedColor}1A` }]}>
                    <Ionicons
                      name={item.icon as keyof typeof Ionicons.glyphMap}
                      size={22}
                      color={selected ? selectedColor : colors.muted}
                    />
                    <Text style={[styles.iconLabel, selected && { color: selectedColor }]}>
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* Escolha da cor */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Escolha uma cor</Text>
            <View style={styles.colorRow}>
              {GOAL_COLORS.map((color) => {
                const selected = color === selectedColor;
                return (
                  <Pressable
                    key={color}
                    onPress={() => setSelectedColor(color)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    style={[styles.colorDot, { backgroundColor: color }, selected && styles.colorDotSelected]}>
                    {selected && <Ionicons name="checkmark" size={16} color={colors.white} />}
                  </Pressable>
                );
              })}
            </View>
          </View>

          {errors.form && <Text style={styles.formError}>{errors.form}</Text>}

          <Button
            label="Criar meta"
            onPress={handleSubmit}
            loading={loading}
            size="lg"
            style={styles.submitBtn}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  headerTitle: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.ink,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    gap: spacing.lg,
  },
  section: {
    gap: spacing.xs + 2,
  },
  sectionTitle: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.inkSoft,
    marginLeft: spacing.xs,
  },
  pickerList: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  iconBox: {
    width: 72,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  iconLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.muted,
  },
  colorRow: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  colorDot: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorDotSelected: {
    borderWidth: 3,
    borderColor: colors.white,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  formError: {
    fontSize: fontSize.sm,
    color: colors.expense,
    fontWeight: '600',
    textAlign: 'center',
  },
  submitBtn: {
    marginTop: spacing.sm,
  },
});
