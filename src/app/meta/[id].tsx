import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';

import { DindimSays } from '@/components/dindim';
import { QuickDepositModal } from '@/components/quick-deposit-modal';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Screen } from '@/components/ui/screen';
import { GOAL_COLORS, GOAL_ICONS } from '@/constants/categories';
import { GOAL_COMPLETED } from '@/constants/dindim-messages';
import { useFinance } from '@/contexts/finance-context';
import { colors, fontSize, radius, shadow, spacing } from '@/theme';
import { formatDate, fromBRDate, maskDate } from '@/utils/date';
import { formatCurrency, maskCurrencyInput, parseCurrencyInput } from '@/utils/format';

export default function MetaDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { goals, depositToGoal, updateGoal, removeGoal } = useFinance();

  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [depositModalMode, setDepositModalMode] = useState<'deposit' | 'withdraw'>('deposit');

  function handleOpenDeposit(mode: 'deposit' | 'withdraw') {
    setDepositModalMode(mode);
    setShowDepositModal(true);
  }

  // Estados para edição da meta
  const goal = goals.find((g) => g.id === id);

  const [editTitle, setEditTitle] = useState('');
  const [editTargetText, setEditTargetText] = useState('');
  const [editSavedText, setEditSavedText] = useState('');
  const [editDeadlineText, setEditDeadlineText] = useState('');
  const [editIcon, setEditIcon] = useState('');
  const [editColor, setEditColor] = useState('');
  const [loadingEdit, setLoadingEdit] = useState(false);

  if (!goal) {
    return (
      <Screen>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Meta não encontrada.</Text>
          <Button label="Voltar para metas" onPress={() => router.back()} fullWidth={false} />
        </View>
      </Screen>
    );
  }

  const currentGoal = goal;
  const percent = currentGoal.targetAmount > 0 ? (currentGoal.savedAmount / currentGoal.targetAmount) * 100 : 0;
  const remaining = Math.max(0, currentGoal.targetAmount - currentGoal.savedAmount);
  const isCompleted = remaining === 0;

  function openEditModal() {
    setEditTitle(currentGoal.title);
    setEditTargetText(formatCurrency(currentGoal.targetAmount).replace('R$', '').trim());
    setEditSavedText(formatCurrency(currentGoal.savedAmount).replace('R$', '').trim());
    setEditDeadlineText(currentGoal.deadline ? formatDate(currentGoal.deadline) : '');
    setEditIcon(currentGoal.icon);
    setEditColor(currentGoal.color);
    setShowEditModal(true);
  }

  async function handleSaveEdit() {
    const target = parseCurrencyInput(editTargetText);
    const saved = parseCurrencyInput(editSavedText);

    if (!editTitle.trim()) {
      Alert.alert('Erro', 'Por favor, informe o nome da meta.');
      return;
    }
    if (target <= 0) {
      Alert.alert('Erro', 'Por favor, informe um objetivo válido maior que zero.');
      return;
    }

    const isoDeadline = editDeadlineText ? fromBRDate(editDeadlineText) : undefined;

    setLoadingEdit(true);
    try {
      await updateGoal(currentGoal.id, {
        title: editTitle.trim(),
        targetAmount: target,
        savedAmount: saved,
        deadline: isoDeadline ?? undefined,
        icon: editIcon,
        color: editColor,
      });
      setShowEditModal(false);
    } catch {
      Alert.alert('Erro', 'Não foi possível atualizar a meta.');
    } finally {
      setLoadingEdit(false);
    }
  }

  function handleDeleteGoal() {
    Alert.alert(
      'Excluir meta',
      `Tem certeza que deseja apagar a meta "${currentGoal.title}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            await removeGoal(currentGoal.id);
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
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Voltar">
          <Ionicons name="arrow-back" size={24} color={colors.ink} />
        </Pressable>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {currentGoal.title}
        </Text>
        <View style={styles.headerRightActions}>
          <Pressable
            onPress={openEditModal}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Editar meta">
            <Ionicons name="create-outline" size={22} color={colors.inkSoft} />
          </Pressable>
          <Pressable
            onPress={handleDeleteGoal}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Excluir meta">
            <Ionicons name="trash-outline" size={22} color={colors.expense} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        {/* Banner do Dindim se concluída */}
        {isCompleted && (
          <DindimSays message={GOAL_COMPLETED} pose="money" tone="green" />
        )}

        {/* Card do Progresso Principal */}
        <Card style={styles.mainCard} tone={isCompleted ? 'green' : 'white'}>
          <View style={styles.iconContainer}>
            <View style={[styles.iconBox, { backgroundColor: `${currentGoal.color}1A` }]}>
              <Ionicons
                name={currentGoal.icon as keyof typeof Ionicons.glyphMap}
                size={32}
                color={currentGoal.color}
              />
            </View>
            <View style={[styles.percentBadge, isCompleted && styles.badgeDone]}>
              <Text style={[styles.percentText, isCompleted && styles.textDone]}>
                {Math.min(100, Math.round(percent))}%
              </Text>
            </View>
          </View>

          <Text style={styles.goalTitle}>{currentGoal.title}</Text>
          <Text style={styles.goalSubtitle}>
            {formatCurrency(currentGoal.savedAmount)} de {formatCurrency(currentGoal.targetAmount)}
          </Text>

          <ProgressBar
            value={percent}
            height={12}
            color={isCompleted ? colors.green : currentGoal.color}
          />

          <View style={styles.cardFooter}>
            <View>
              <Text style={styles.footerLabel}>Faltam guardar</Text>
              <Text style={styles.footerValue}>{formatCurrency(remaining)}</Text>
            </View>
            {currentGoal.deadline && (
              <View style={styles.alignRight}>
                <Text style={styles.footerLabel}>Prazo desejado</Text>
                <Text style={styles.footerValue}>{formatDate(currentGoal.deadline)}</Text>
              </View>
            )}
          </View>
        </Card>

        {/* Botões Principais de Gestão do Dinheiro */}
        <Card style={styles.actionSection}>
          <Text style={styles.sectionTitle}>Gerenciar valor da meta</Text>
          <Text style={styles.sectionSubtitle}>
            Guardar (+), resgatar (-) ou ajustar os dados e valor desta meta.
          </Text>

          <View style={styles.actionsRow}>
            <Button
              label="Guardar (+)"
              icon="add-circle-outline"
              size="md"
              style={styles.flex1}
              onPress={() => handleOpenDeposit('deposit')}
            />
            <Button
              label="Resgatar (-)"
              variant="outline"
              icon="remove-circle-outline"
              size="md"
              style={styles.flex1}
              onPress={() => handleOpenDeposit('withdraw')}
            />
          </View>

          <Button
            label="Ajustar saldo / Editar meta"
            variant="ghost"
            icon="create-outline"
            size="sm"
            onPress={openEditModal}
          />
        </Card>

        {/* Opção de Excluir */}
        <View style={styles.deleteContainer}>
          <Button
            label="Excluir esta meta"
            variant="danger"
            icon="trash-outline"
            onPress={handleDeleteGoal}
          />
        </View>
      </ScrollView>

      {/* Modal de Depósito / Resgate Rápido */}
      <QuickDepositModal
        goal={currentGoal}
        visible={showDepositModal}
        initialMode={depositModalMode}
        onClose={() => setShowDepositModal(false)}
      />

      {/* Modal de Edição da Meta */}
      <Modal visible={showEditModal} animationType="slide" onRequestClose={() => setShowEditModal(false)}>
        <Screen padded={false}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalHeaderTitle}>Editar meta</Text>
            <Pressable onPress={() => setShowEditModal(false)} hitSlop={10}>
              <Ionicons name="close-circle" size={28} color={colors.muted} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.modalContent} showsVerticalScrollIndicator={false}>
            <Input
              label="Nome da meta"
              icon="flag-outline"
              value={editTitle}
              onChangeText={setEditTitle}
            />

            <Input
              label="Quanto você precisa guardar? (Objetivo)"
              icon="cash-outline"
              prefix="R$ "
              keyboardType="numeric"
              value={editTargetText}
              onChangeText={(text) => setEditTargetText(maskCurrencyInput(text))}
            />

            <Input
              label="Quanto você JÁ tem guardado nesta meta?"
              icon="wallet-outline"
              prefix="R$ "
              keyboardType="numeric"
              value={editSavedText}
              onChangeText={(text) => setEditSavedText(maskCurrencyInput(text))}
              hint="Altere aqui para ajustar o saldo exato acumulado."
            />

            <Input
              label="Prazo para conquistar (opcional)"
              icon="calendar-outline"
              placeholder="DD/MM/AAAA"
              keyboardType="numeric"
              value={editDeadlineText}
              onChangeText={(text) => setEditDeadlineText(maskDate(text))}
            />

            {/* Ícones */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Ícone</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pickerList}>
                {GOAL_ICONS.map((item) => {
                  const selected = item.icon === editIcon;
                  return (
                    <Pressable
                      key={item.icon}
                      onPress={() => setEditIcon(item.icon)}
                      style={[styles.iconBoxPicker, selected && { borderColor: editColor, backgroundColor: `${editColor}1A` }]}>
                      <Ionicons
                        name={item.icon as keyof typeof Ionicons.glyphMap}
                        size={22}
                        color={selected ? editColor : colors.muted}
                      />
                      <Text style={[styles.iconLabelPicker, selected && { color: editColor }]}>
                        {item.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            {/* Cores */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Cor</Text>
              <View style={styles.colorRow}>
                {GOAL_COLORS.map((color) => {
                  const selected = color === editColor;
                  return (
                    <Pressable
                      key={color}
                      onPress={() => setEditColor(color)}
                      style={[styles.colorDot, { backgroundColor: color }, selected && styles.colorDotSelected]}>
                      {selected && <Ionicons name="checkmark" size={16} color={colors.white} />}
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <Button
              label="Salvar alterações"
              onPress={handleSaveEdit}
              loading={loadingEdit}
              size="lg"
              style={styles.saveEditBtn}
            />
          </ScrollView>
        </Screen>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  notFoundText: {
    fontSize: fontSize.lg,
    color: colors.muted,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    gap: spacing.md,
  },
  headerTitle: {
    flex: 1,
    fontSize: fontSize.lg,
    fontWeight: '800',
    color: colors.ink,
    textAlign: 'center',
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    gap: spacing.xl,
  },
  mainCard: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xl,
    ...shadow.card,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  iconBox: {
    width: 68,
    height: 68,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentBadge: {
    position: 'absolute',
    bottom: -8,
    backgroundColor: colors.yellowSoft,
    borderRadius: radius.pill,
    paddingVertical: 2,
    paddingHorizontal: spacing.sm,
  },
  badgeDone: {
    backgroundColor: colors.green,
  },
  percentText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.yellowDark,
  },
  textDone: {
    color: colors.white,
  },
  goalTitle: {
    fontSize: fontSize.xxl,
    fontWeight: '800',
    color: colors.ink,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  goalSubtitle: {
    fontSize: fontSize.sm,
    color: colors.muted,
    fontWeight: '600',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    alignSelf: 'stretch',
    marginTop: spacing.xs,
  },
  footerLabel: {
    fontSize: fontSize.xs,
    color: colors.muted,
    fontWeight: '600',
  },
  footerValue: {
    fontSize: fontSize.md,
    fontWeight: '800',
    color: colors.ink,
    marginTop: 2,
  },
  alignRight: {
    alignItems: 'flex-end',
  },
  actionSection: {
    gap: spacing.md,
  },
  sectionTitle: {
    fontSize: fontSize.md,
    fontWeight: '800',
    color: colors.ink,
  },
  sectionSubtitle: {
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  flex1: {
    flex: 1,
  },
  deleteContainer: {
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  modalHeaderTitle: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.ink,
  },
  modalContent: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    gap: spacing.lg,
  },
  section: {
    gap: spacing.xs,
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
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  iconLabelPicker: {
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
  saveEditBtn: {
    marginTop: spacing.md,
  },
});
