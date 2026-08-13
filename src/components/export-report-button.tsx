import { Ionicons } from '@expo/vector-icons';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text } from 'react-native';

import { useColors } from '@/contexts/theme-context';
import { useAuth } from '@/contexts/auth-context';
import { useFinance } from '@/contexts/finance-context';
import { radius, spacing, fontSize } from '@/theme';
import { buildReportHTML } from '@/utils/report';
import { monthLabel } from '@/utils/date';

/**
 * Botão premium de exportação — gera PDF do relatório mensal
 * e abre o menu nativo de compartilhamento.
 */
export function ExportReportButton() {
  const colors = useColors();
  const { user } = useAuth();
  const { monthTransactions, summary, selectedMonth } = useFinance();
  const [loading, setLoading] = useState(false);

  async function handleExport() {
    setLoading(true);
    try {
      const html = buildReportHTML(monthTransactions, summary, selectedMonth, user);
      const { uri } = await Print.printToFileAsync({ html, base64: false });

      const canShare = await Sharing.isAvailableAsync();
      if (!canShare) {
        Alert.alert('Compartilhamento indisponível', 'Seu dispositivo não suporta compartilhamento de arquivos.');
        return;
      }

      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: `Relatório Poupi — ${monthLabel(selectedMonth)}`,
        UTI: 'com.adobe.pdf',
      });
    } catch (err) {
      Alert.alert('Erro', 'Não foi possível gerar o relatório. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Pressable
      onPress={handleExport}
      disabled={loading}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: colors.greenSoft, borderColor: colors.greenBorder },
        pressed && styles.pressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel="Exportar relatório do mês em PDF">
      {loading ? (
        <ActivityIndicator size={16} color={colors.greenDark} />
      ) : (
        <Ionicons name="share-outline" size={16} color={colors.greenDark} />
      )}
      <Text style={[styles.label, { color: colors.greenDark }]}>
        {loading ? 'Gerando PDF…' : 'Exportar relatório'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
    borderWidth: 1.5,
  },
  label: {
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.97 }],
  },
});
