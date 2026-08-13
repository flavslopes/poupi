import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useColors } from '@/contexts/theme-context';
import { useBudget } from '@/contexts/budget-context';
import { useFinance } from '@/contexts/finance-context';
import { EXPENSE_CATEGORIES } from '@/constants/categories';
import { fontSize, radius, spacing } from '@/theme';
import { formatCurrency, maskCurrencyInput, parseCurrencyInput } from '@/utils/format';

export default function CategoriaLimiteScreen() {
  const colors = useColors();
  const router = useRouter();
  const { id: preselectedId } = useLocalSearchParams<{ id?: string }>();
  const { budgets, setBudget, removeBudget, getBudget } = useBudget();
  const { expensesByCategory, selectedMonth } = useFinance();

  const [editingId, setEditingId] = useState<string | null>(preselectedId ?? null);
  const [limitText, setLimitText] = useState('');

  const expenses = expensesByCategory(selectedMonth);
  const expMap = new Map(expenses.map((e) => [e.categoryId, e.total]));

  useEffect(() => {
    if (editingId) {
      const existing = getBudget(editingId);
      setLimitText(existing ? formatCurrency(existing.limit, false) : '');
    }
  }, [editingId, getBudget]);

  async function handleSave() {
    if (!editingId) return;
    const value = parseCurrencyInput(limitText);
    if (isNaN(value) || value < 0) {
      Alert.alert('Valor inválido', 'Informe um limite válido maior que zero.');
      return;
    }
    await setBudget(editingId, value);
    setEditingId(null);
    setLimitText('');
  }

  async function handleRemove(catId: string) {
    await removeBudget(catId);
    if (editingId === catId) {
      setEditingId(null);
      setLimitText('');
    }
  }

  const editingCat = EXPENSE_CATEGORIES.find((c) => c.id === editingId);

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={['top', 'left', 'right']}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.divider }]}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="close" size={24} color={colors.ink} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.ink }]}>Limites por Categoria</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Painel de edição inline */}
        {editingId && editingCat && (
          <View style={[styles.editPanel, { backgroundColor: colors.surface, borderColor: colors.greenBorder }]}>
            <View style={styles.editPanelHeader}>
              <View style={[styles.catIcon, { backgroundColor: editingCat.color + '20' }]}>
                <Ionicons name={editingCat.icon as any} size={18} color={editingCat.color} />
              </View>
              <Text style={[styles.editPanelTitle, { color: colors.ink }]}>
                Limite para {editingCat.label}
              </Text>
              <Pressable onPress={() => setEditingId(null)} hitSlop={8}>
                <Ionicons name="close-circle" size={20} color={colors.muted} />
              </Pressable>
            </View>

            <View style={[styles.inputRow, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]}>
              <Text style={[styles.prefix, { color: colors.inkSoft }]}>R$</Text>
              <TextInput
                style={[styles.input, { color: colors.ink }]}
                value={limitText}
                onChangeText={(t) => setLimitText(maskCurrencyInput(t))}
                keyboardType="numeric"
                placeholder="0,00"
                placeholderTextColor={colors.placeholder}
                autoFocus
              />
            </View>

            <View style={styles.editActions}>
              {getBudget(editingId) && (
                <Pressable
                  onPress={() => handleRemove(editingId)}
                  style={[styles.btnDanger, { borderColor: colors.danger }]}>
                  <Text style={[styles.btnDangerText, { color: colors.danger }]}>Remover limite</Text>
                </Pressable>
              )}
              <Pressable
                onPress={handleSave}
                style={[styles.btnSave, { backgroundColor: colors.green }]}>
                <Text style={styles.btnSaveText}>Salvar</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Lista de categorias */}
        <Text style={[styles.sectionTitle, { color: colors.inkSoft }]}>Categorias de Despesa</Text>

        {EXPENSE_CATEGORIES.map((cat, idx) => {
          const budget = getBudget(cat.id);
          const spent = expMap.get(cat.id) ?? 0;
          const hasLimit = !!budget && budget.limit > 0;
          const pct = hasLimit ? Math.min((spent / budget.limit) * 100, 100) : 0;
          const over = hasLimit && spent > budget.limit;
          const isEditing = editingId === cat.id;

          return (
            <Pressable
              key={cat.id}
              onPress={() => {
                setEditingId(cat.id);
                const existing = getBudget(cat.id);
                setLimitText(existing ? formatCurrency(existing.limit, false) : '');
              }}
              style={({ pressed }) => [
                styles.catRow,
                {
                  backgroundColor: isEditing ? colors.greenSoft : colors.surface,
                  borderColor: isEditing ? colors.greenBorder : colors.border,
                },
                pressed && { opacity: 0.8 },
              ]}>
              <View style={[styles.catIcon, { backgroundColor: cat.color + '20' }]}>
                <Ionicons name={cat.icon as any} size={18} color={cat.color} />
              </View>

              <View style={styles.catBody}>
                <View style={styles.catTopRow}>
                  <Text style={[styles.catLabel, { color: colors.ink }]}>{cat.label}</Text>
                  {hasLimit ? (
                    <Text style={[styles.catLimit, { color: over ? colors.danger : colors.inkSoft }]}>
                      {formatCurrency(spent)} / {formatCurrency(budget!.limit)}
                    </Text>
                  ) : (
                    <Text style={[styles.catNoLimit, { color: colors.muted }]}>Sem limite</Text>
                  )}
                </View>

                {hasLimit && (
                  <View style={[styles.barTrack, { backgroundColor: colors.surfaceMuted }]}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          width: `${pct}%` as any,
                          backgroundColor: over
                            ? colors.danger
                            : pct >= 90
                            ? colors.yellow
                            : colors.green,
                        },
                      ]}
                    />
                  </View>
                )}
              </View>

              <Ionicons
                name={isEditing ? 'pencil' : 'chevron-forward'}
                size={14}
                color={colors.muted}
              />
            </Pressable>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: fontSize.lg,
    fontWeight: '800',
  },
  content: {
    padding: spacing.xl,
    gap: spacing.md,
    paddingBottom: 48,
  },
  editPanel: {
    borderRadius: radius.xl,
    borderWidth: 1.5,
    padding: spacing.lg,
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  editPanelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  editPanelTitle: {
    fontSize: fontSize.md,
    fontWeight: '700',
    flex: 1,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.lg,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  prefix: {
    fontSize: fontSize.md,
    fontWeight: '700',
  },
  input: {
    flex: 1,
    fontSize: fontSize.xl,
    fontWeight: '800',
  },
  editActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'flex-end',
  },
  btnDanger: {
    borderWidth: 1.5,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs + 2,
  },
  btnDangerText: {
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  btnSave: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xs + 2,
  },
  btnSaveText: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: '#fff',
  },
  sectionTitle: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.xs,
  },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
  },
  catIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catBody: {
    flex: 1,
    gap: 4,
  },
  catTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  catLabel: {
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  catLimit: {
    fontSize: fontSize.xs,
    fontWeight: '600',
  },
  catNoLimit: {
    fontSize: fontSize.xs,
  },
  barTrack: {
    height: 4,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
});
