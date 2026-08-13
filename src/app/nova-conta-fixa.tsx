import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { CategoryPicker } from '@/components/category-picker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Screen } from '@/components/ui/screen';
import { GOAL_COLORS, GOAL_ICONS } from '@/constants/categories';
import { useFinance } from '@/contexts/finance-context';
import { useColors } from '@/contexts/theme-context';
import { fontSize, radius, spacing } from '@/theme';
import { formatCurrency, maskCurrencyInput, parseCurrencyInput } from '@/utils/format';

export default function NovaContaFixaScreen() {
  const router = useRouter();
  const colors = useColors();
  const params = useLocalSearchParams<{ id?: string }>();
  const { recurringBills, addRecurringBill, updateRecurringBill, removeRecurringBill } =
    useFinance();

  const editingBill = params.id ? recurringBills.find((b) => b.id === params.id) : null;

  const [name, setName] = useState(editingBill?.name ?? '');
  const [amountText, setAmountText] = useState(
    editingBill ? formatCurrency(editingBill.amount).replace('R$', '').trim() : '',
  );
  const [dueDayText, setDueDayText] = useState(editingBill ? String(editingBill.dueDay) : '10');
  const [categoryId, setCategoryId] = useState(editingBill?.categoryId ?? 'contas');
  const [icon, setIcon] = useState(editingBill?.icon ?? 'receipt');
  const [color, setColor] = useState(editingBill?.color ?? colors.green);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!name.trim()) {
      Alert.alert('Erro', 'Por favor, informe o nome da conta ou assinatura.');
      return;
    }

    const amount = parseCurrencyInput(amountText);
    if (amount <= 0) {
      Alert.alert('Erro', 'Informe um valor válido maior que zero.');
      return;
    }

    const dueDay = parseInt(dueDayText, 10);
    if (isNaN(dueDay) || dueDay < 1 || dueDay > 31) {
      Alert.alert('Erro', 'Informe um dia de vencimento válido (entre 1 e 31).');
      return;
    }

    setLoading(true);
    try {
      if (editingBill) {
        await updateRecurringBill(editingBill.id, {
          name: name.trim(),
          amount,
          dueDay,
          categoryId,
          icon,
          color,
        });
      } else {
        await addRecurringBill({
          name: name.trim(),
          amount,
          dueDay,
          categoryId,
          icon,
          color,
        });
      }
      router.back();
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar a conta fixa.');
    } finally {
      setLoading(false);
    }
  }

  function handleDelete() {
    if (!editingBill) return;
    Alert.alert(
      'Excluir conta fixa',
      `Tem certeza que deseja apagar "${editingBill.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            await removeRecurringBill(editingBill.id);
            router.back();
          },
        },
      ],
    );
  }

  return (
    <Screen padded={false}>
      {/* Cabeçalho */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.ink }]}>
          {editingBill ? 'Editar conta fixa' : 'Nova conta / assinatura'}
        </Text>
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
          {/* Nome */}
          <Input
            label="Nome da conta ou assinatura"
            icon="card-outline"
            placeholder="Ex: Netflix, Aluguel, Internet, Spotify, Luz..."
            value={name}
            onChangeText={setName}
            autoFocus={!editingBill}
          />

          {/* Valor */}
          <Input
            label="Valor mensal"
            prefix="R$ "
            placeholder="0,00"
            keyboardType="numeric"
            value={amountText}
            onChangeText={(text) => setAmountText(maskCurrencyInput(text))}
          />

          {/* Dia de Vencimento */}
          <Input
            label="Dia do vencimento (1 a 31)"
            icon="calendar-outline"
            placeholder="Ex: 10"
            keyboardType="numeric"
            maxLength={2}
            value={dueDayText}
            onChangeText={setDueDayText}
          />

          {/* Categoria */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.inkSoft }]}>Categoria</Text>
            <CategoryPicker type="expense" value={categoryId} onChange={setCategoryId} />
          </View>

          {/* Ícone */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.inkSoft }]}>Ícone</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.pickerList}>
              {GOAL_ICONS.map((item) => {
                const selected = item.icon === icon;
                return (
                  <Pressable
                    key={item.icon}
                    onPress={() => setIcon(item.icon)}
                    style={[
                      styles.iconBoxPicker,
                      { borderColor: colors.border },
                      selected && { borderColor: color, backgroundColor: `${color}1A` },
                    ]}>
                    <Ionicons
                      name={item.icon as keyof typeof Ionicons.glyphMap}
                      size={22}
                      color={selected ? color : colors.muted}
                    />
                    <Text style={[styles.iconLabelPicker, selected && { color }]}>
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* Cor */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.inkSoft }]}>Cor</Text>
            <View style={styles.colorRow}>
              {GOAL_COLORS.map((c) => {
                const selected = c === color;
                return (
                  <Pressable
                    key={c}
                    onPress={() => setColor(c)}
                    style={[styles.colorDot, { backgroundColor: c }, selected && styles.colorDotSelected]}>
                    {selected && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Button
            label={editingBill ? 'Salvar alterações' : 'Cadastrar conta'}
            onPress={handleSubmit}
            loading={loading}
            size="lg"
            style={styles.submitBtn}
          />

          {editingBill && (
            <Button
              label="Excluir esta conta"
              variant="danger"
              icon="trash-outline"
              onPress={handleDelete}
              style={styles.deleteBtn}
            />
          )}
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
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    gap: spacing.lg,
  },
  section: {
    gap: spacing.xs,
  },
  sectionTitle: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    marginLeft: spacing.xs,
  },
  pickerList: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  iconBoxPicker: {
    width: 72,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    backgroundColor: '#FFFFFF',
  },
  iconLabelPicker: {
    fontSize: 10,
    fontWeight: '700',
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
    borderColor: '#FFFFFF',
    elevation: 3,
  },
  submitBtn: {
    marginTop: spacing.sm,
  },
  deleteBtn: {
    marginTop: spacing.xs,
  },
});
