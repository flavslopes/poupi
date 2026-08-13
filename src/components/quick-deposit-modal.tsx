import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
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

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useFinance } from '@/contexts/finance-context';
import { colors, fontSize, radius, spacing } from '@/theme';
import type { Goal } from '@/types';
import { formatCurrency, maskCurrencyInput, parseCurrencyInput } from '@/utils/format';

interface QuickDepositModalProps {
  goal: Goal | null;
  visible: boolean;
  onClose: () => void;
  initialMode?: 'deposit' | 'withdraw';
}

const PRESET_AMOUNTS = [20, 50, 100, 200, 500];

export function QuickDepositModal({
  goal,
  visible,
  onClose,
  initialMode = 'deposit',
}: QuickDepositModalProps) {
  const { depositToGoal } = useFinance();
  const [mode, setMode] = useState<'deposit' | 'withdraw'>(initialMode);
  const [amountText, setAmountText] = useState('');
  const [recordTx, setRecordTx] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      setMode(initialMode);
      setAmountText('');
    }
  }, [visible, initialMode]);

  if (!goal) return null;

  const parsedAmount = parseCurrencyInput(amountText);

  async function handleConfirm(amountToUse?: number) {
    const finalAmount = amountToUse ?? parsedAmount;
    if (finalAmount <= 0) {
      Alert.alert('Valor inválido', 'Por favor, informe um valor maior que zero.');
      return;
    }

    setLoading(true);
    try {
      const signedAmount = mode === 'deposit' ? finalAmount : -finalAmount;
      await depositToGoal(goal!.id, signedAmount, {
        recordTransaction: recordTx,
      });
      setAmountText('');
      onClose();
    } catch {
      Alert.alert('Erro', 'Não foi possível registrar a operação.');
    } finally {
      setLoading(false);
    }
  }

  function selectPreset(val: number) {
    setAmountText(formatCurrency(val).replace('R$', '').trim());
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.goalInfo}>
              <View style={[styles.iconBox, { backgroundColor: `${goal.color}1A` }]}>
                <Ionicons
                  name={goal.icon as keyof typeof Ionicons.glyphMap}
                  size={20}
                  color={goal.color}
                />
              </View>
              <View style={styles.flexShrink}>
                <Text style={styles.goalTitle} numberOfLines={1}>
                  {goal.title}
                </Text>
                <Text style={styles.goalSaved}>
                  Atual: {formatCurrency(goal.savedAmount)} de {formatCurrency(goal.targetAmount)}
                </Text>
              </View>
            </View>

            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={24} color={colors.muted} />
            </Pressable>
          </View>

          {/* Abas Depósito / Resgate */}
          <View style={styles.tabRow}>
            <Pressable
              style={[styles.tabBtn, mode === 'deposit' && styles.tabBtnActive]}
              onPress={() => setMode('deposit')}>
              <Ionicons
                name="add-circle"
                size={18}
                color={mode === 'deposit' ? colors.greenDeep : colors.muted}
              />
              <Text
                style={[
                  styles.tabText,
                  mode === 'deposit' && { color: colors.greenDeep, fontWeight: '700' },
                ]}>
                Guardar (+)
              </Text>
            </Pressable>

            <Pressable
              style={[styles.tabBtn, mode === 'withdraw' && styles.tabBtnActiveWithdraw]}
              onPress={() => setMode('withdraw')}>
              <Ionicons
                name="remove-circle"
                size={18}
                color={mode === 'withdraw' ? colors.expense : colors.muted}
              />
              <Text
                style={[
                  styles.tabText,
                  mode === 'withdraw' && { color: colors.expense, fontWeight: '700' },
                ]}>
                Resgatar (-)
              </Text>
            </Pressable>
          </View>

          {/* Presets rápidos */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Valores rápidos</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.presetsList}>
              {PRESET_AMOUNTS.map((val) => (
                <Pressable
                  key={val}
                  style={styles.presetChip}
                  onPress={() => selectPreset(val)}>
                  <Text style={styles.presetText}>+ R$ {val}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          {/* Input de valor */}
          <Input
            label={mode === 'deposit' ? 'Quanto você quer guardar?' : 'Quanto quer resgatar?'}
            prefix="R$ "
            placeholder="0,00"
            keyboardType="numeric"
            value={amountText}
            onChangeText={(text) => setAmountText(maskCurrencyInput(text))}
          />

          {/* Toggle de lançamento financeiro */}
          <View style={styles.switchRow}>
            <View style={styles.switchTexts}>
              <Text style={styles.switchTitle}>
                {mode === 'deposit' ? 'Abater do saldo do mês' : 'Adicionar ao saldo do mês'}
              </Text>
              <Text style={styles.switchSub}>
                {mode === 'deposit'
                  ? 'Gera uma despesa na categoria Metas / Poupança'
                  : 'Gera uma receita de resgate de investimento'}
              </Text>
            </View>
            <Switch
              value={recordTx}
              onValueChange={setRecordTx}
              trackColor={{ false: colors.border, true: colors.green }}
              thumbColor={colors.white}
            />
          </View>

          {/* Botão de confirmação */}
          <Button
            label={
              mode === 'deposit'
                ? parsedAmount > 0
                  ? `Guardar ${formatCurrency(parsedAmount)}`
                  : 'Confirmar depósito'
                : parsedAmount > 0
                  ? `Resgatar ${formatCurrency(parsedAmount)}`
                  : 'Confirmar resgate'
            }
            onPress={() => handleConfirm()}
            loading={loading}
            disabled={parsedAmount <= 0}
            variant={mode === 'deposit' ? 'primary' : 'danger'}
            size="lg"
            style={styles.confirmBtn}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  modalContent: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  goalInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  flexShrink: {
    flex: 1,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalTitle: {
    fontSize: fontSize.md,
    fontWeight: '800',
    color: colors.ink,
  },
  goalSaved: {
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    padding: 4,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  tabBtnActive: {
    backgroundColor: colors.greenSoft,
  },
  tabBtnActiveWithdraw: {
    backgroundColor: 'rgba(229,83,61,0.1)',
  },
  tabText: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.muted,
  },
  section: {
    gap: spacing.xs,
  },
  sectionTitle: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.muted,
  },
  presetsList: {
    gap: spacing.xs,
  },
  presetChip: {
    backgroundColor: colors.yellowSoft,
    borderRadius: radius.pill,
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.md,
  },
  presetText: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: colors.yellowDark,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  switchTexts: {
    flex: 1,
  },
  switchTitle: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.ink,
  },
  switchSub: {
    fontSize: fontSize.xs,
    color: colors.muted,
    marginTop: 2,
  },
  confirmBtn: {
    marginTop: spacing.xs,
  },
});
