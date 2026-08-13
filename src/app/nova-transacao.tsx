import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { CategoryPicker } from '@/components/category-picker';
import { TypeSwitch } from '@/components/type-switch';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Screen } from '@/components/ui/screen';
import { categoriesByType } from '@/constants/categories';
import { useFinance } from '@/contexts/finance-context';
import { colors, fontSize, radius, spacing } from '@/theme';
import type { TransactionType } from '@/types';
import { formatDate, fromBRDate, maskDate, todayISO } from '@/utils/date';
import { maskCurrencyInput, parseCurrencyInput } from '@/utils/format';

export default function NovaTransacaoScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ tipo?: string }>();
  const initialType: TransactionType =
    params.tipo === 'income' || params.tipo === 'expense' ? params.tipo : 'expense';

  const { addTransaction, goals, depositToGoal } = useFinance();

  const [type, setType] = useState<TransactionType>(initialType);
  const [amountText, setAmountText] = useState('');
  const [categoryId, setCategoryId] = useState(() => categoriesByType(initialType)[0]?.id ?? '');
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [dateText, setDateText] = useState(() => formatDate(todayISO()));

  const [errors, setErrors] = useState<{ amount?: string; date?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);

  function handleTypeChange(nextType: TransactionType) {
    setType(nextType);
    const newCategories = categoriesByType(nextType);
    if (!newCategories.some((c) => c.id === categoryId)) {
      setCategoryId(newCategories[0]?.id ?? '');
    }
  }

  function validate() {
    const next: typeof errors = {};
    const amount = parseCurrencyInput(amountText);
    if (!amountText || amount <= 0) {
      next.amount = 'Informe um valor maior que R$ 0,00.';
    }
    const isoDate = fromBRDate(dateText);
    if (!isoDate) {
      next.date = 'Data inválida. Use o formato DD/MM/AAAA.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit() {
    if (!validate()) return;
    setLoading(true);
    try {
      const amount = parseCurrencyInput(amountText);
      const isoDate = fromBRDate(dateText) ?? todayISO();

      const selectedGoal = goals.find((g) => g.id === selectedGoalId);

      await addTransaction({
        type,
        amount,
        categoryId: selectedGoalId ? 'metas' : categoryId,
        description: description.trim() || (selectedGoal ? `Aporte na meta: ${selectedGoal.title}` : ''),
        date: isoDate,
      });

      if (selectedGoalId) {
        await depositToGoal(selectedGoalId, amount);
      }

      router.back();
    } catch (error) {
      setErrors({ form: error instanceof Error ? error.message : 'Erro ao salvar lançamento.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen padded={false}>
      {/* Cabeçalho do modal */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Novo lançamento</Text>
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
          {/* Seletor de Tipo: Recebi / Gastei */}
          <TypeSwitch value={type} onChange={handleTypeChange} />

          {/* Campo de valor grande */}
          <View style={styles.amountContainer}>
            <Text style={styles.amountLabel}>Valor do lançamento</Text>
            <View style={styles.amountRow}>
              <Text style={styles.currencySymbol}>R$</Text>
              <Input
                placeholder="0,00"
                keyboardType="numeric"
                value={amountText}
                onChangeText={(text) => {
                  setAmountText(maskCurrencyInput(text));
                  setErrors((current) => ({ ...current, amount: undefined }));
                }}
                style={styles.amountInput}
                containerStyle={styles.amountInputWrapper}
                autoFocus
              />
            </View>
            {errors.amount && <Text style={styles.errorText}>{errors.amount}</Text>}
          </View>

          {/* Seletor de Categoria */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Categoria</Text>
            <CategoryPicker type={type} value={categoryId} onChange={setCategoryId} />
          </View>

          {/* Guardar em uma Meta (opcional) */}
          {type === 'expense' && goals.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Guardar em uma meta (opcional)</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.goalPickerList}>
                <Pressable
                  style={[styles.goalChip, selectedGoalId === null && styles.goalChipSelected]}
                  onPress={() => setSelectedGoalId(null)}>
                  <Text style={[styles.goalChipText, selectedGoalId === null && styles.goalChipTextSelected]}>
                    Nenhuma meta
                  </Text>
                </Pressable>
                {goals.map((g) => {
                  const selected = selectedGoalId === g.id;
                  return (
                    <Pressable
                      key={g.id}
                      style={[
                        styles.goalChip,
                        selected && { backgroundColor: `${g.color}26`, borderColor: g.color },
                      ]}
                      onPress={() => setSelectedGoalId(g.id)}>
                      <Ionicons name={g.icon as any} size={14} color={selected ? g.color : colors.muted} />
                      <Text style={[styles.goalChipText, selected && { color: g.color, fontWeight: '700' }]}>
                        {g.title}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* Descrição */}
          <Input
            label="Descrição (opcional)"
            icon="create-outline"
            placeholder="Ex: Almoço de domingo, Salário..."
            value={description}
            onChangeText={setDescription}
          />

          {/* Data */}
          <Input
            label="Data"
            icon="calendar-outline"
            placeholder="DD/MM/AAAA"
            keyboardType="numeric"
            value={dateText}
            onChangeText={(text) => {
              setDateText(maskDate(text));
              setErrors((current) => ({ ...current, date: undefined }));
            }}
            error={errors.date}
          />

          {errors.form && <Text style={styles.formError}>{errors.form}</Text>}

          <Button
            label="Salvar lançamento"
            onPress={handleSubmit}
            loading={loading}
            size="lg"
            variant={type === 'expense' ? 'primary' : 'secondary'}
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
  amountContainer: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
  },
  amountLabel: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.muted,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  currencySymbol: {
    fontSize: fontSize.xxl,
    fontWeight: '800',
    color: colors.inkSoft,
  },
  amountInputWrapper: {
    minWidth: 160,
  },
  amountInput: {
    fontSize: fontSize.display,
    fontWeight: '800',
    color: colors.ink,
    textAlign: 'center',
  },
  section: {
    gap: spacing.xs,
  },
  sectionTitle: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.inkSoft,
    marginLeft: spacing.xs,
  },
  goalPickerList: {
    gap: spacing.xs,
    paddingVertical: spacing.xs,
  },
  goalChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  goalChipSelected: {
    backgroundColor: colors.greenSoft,
    borderColor: colors.greenBorder,
  },
  goalChipText: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.muted,
  },
  goalChipTextSelected: {
    color: colors.greenDeep,
    fontWeight: '700',
  },
  errorText: {
    fontSize: fontSize.xs,
    color: colors.expense,
    fontWeight: '600',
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
