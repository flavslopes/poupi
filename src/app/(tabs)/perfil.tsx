import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { Dindim } from '@/components/dindim';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Screen } from '@/components/ui/screen';
import { SectionHeader } from '@/components/ui/section-header';
import { useAuth } from '@/contexts/auth-context';
import { useFinance } from '@/contexts/finance-context';
import { useColors, useTheme } from '@/contexts/theme-context';
import { colors, fontSize, radius, shadow, spacing } from '@/theme';
import { monthLabel } from '@/utils/date';
import { formatCurrency, initials, maskCurrencyInput, parseCurrencyInput } from '@/utils/format';
import {
  cancelDailyReminder,
  requestPermission,
  scheduleDailyReminder,
} from '@/services/notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function PerfilScreen() {
  const router = useRouter();
  const { user, signOut, updateProfile } = useAuth();
  const { transactions, goals, monthlyHistory } = useFinance();
  const { isDark, toggleTheme } = useTheme();
  const colors = useColors();

  const [incomeText, setIncomeText] = useState(() =>
    user?.monthlyIncome ? formatCurrency(user.monthlyIncome, false) : '',
  );
  const [savingIncome, setSavingIncome] = useState(false);
  const [incomeSuccess, setIncomeSuccess] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  // Carrega preferência de notificação
  useEffect(() => {
    AsyncStorage.getItem('@poupi/notifications-enabled').then((val) => {
      setNotificationsEnabled(val !== 'false');
    });
  }, []);

  async function handleToggleNotifications(value: boolean) {
    setNotificationsEnabled(value);
    await AsyncStorage.setItem('@poupi/notifications-enabled', value ? 'true' : 'false');
    if (value) {
      const granted = await requestPermission();
      if (granted) await scheduleDailyReminder(user?.name);
    } else {
      await cancelDailyReminder();
    }
  }

  // Estatísticas
  const totalTransactions = transactions.length;
  const completedGoals = goals.filter((g) => g.savedAmount >= g.targetAmount).length;

  const mostEconomicalMonth = useMemo(() => {
    const history = monthlyHistory(6);
    // Filtra meses que tiveram algum gasto ou receita
    const activeMonths = history.filter((h) => h.income > 0 || h.expense > 0);
    if (activeMonths.length === 0) return null;
    // O mês mais econômico é o que teve o menor gasto total
    const best = [...activeMonths].sort((a, b) => a.expense - b.expense)[0];
    return best ? monthLabel(best.month) : null;
  }, [monthlyHistory]);

  async function handleSaveIncome() {
    setSavingIncome(true);
    try {
      const parsed = incomeText ? parseCurrencyInput(incomeText) : undefined;
      await updateProfile({ monthlyIncome: parsed });
      setIncomeSuccess(true);
      setTimeout(() => setIncomeSuccess(false), 3000);
    } catch {
      Alert.alert('Erro', 'Não foi possível atualizar a renda mensal.');
    } finally {
      setSavingIncome(false);
    }
  }

  function handleSignOut() {
    Alert.alert('Sair do Poupi', 'Tem certeza que deseja fechar sua sessão?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/(auth)/login');
        },
      },
    ]);
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Perfil do usuário */}
        <View style={styles.userCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.name ? initials(user.name) : '?'}</Text>
          </View>
          <Text style={styles.userName}>{user?.name ?? 'Usuário'}</Text>
          <Text style={styles.userEmail}>{user?.email ?? ''}</Text>
        </View>

        {/* Estatísticas financeiras */}
        <View style={styles.section}>
          <SectionHeader title="Suas estatísticas" subtitle="Resumo da sua jornada no Poupi" />
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Ionicons name="receipt-outline" size={24} color={colors.green} />
              <Text style={styles.statValue}>{totalTransactions}</Text>
              <Text style={styles.statLabel}>Lançamentos</Text>
            </View>

            <View style={styles.statBox}>
              <Ionicons name="trophy-outline" size={24} color={colors.yellowDark} />
              <Text style={styles.statValue}>{completedGoals}</Text>
              <Text style={styles.statLabel}>Metas batidas</Text>
            </View>

            <View style={styles.statBoxFull}>
              <Ionicons name="sparkles-outline" size={22} color={colors.greenDark} />
              <View style={styles.statFullTexts}>
                <Text style={styles.statFullTitle}>Mês mais econômico</Text>
                <Text style={styles.statFullValue}>
                  {mostEconomicalMonth ?? 'Ainda não há dados suficientes'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Configurações da Conta: Renda mensal */}
        <Card style={styles.cardSection}>
          <SectionHeader
            title="Sua Renda Mensal"
            subtitle="Usada para calcular seu limite de economia"
          />
          <Input
            label="Renda estimada"
            icon="cash-outline"
            prefix="R$ "
            placeholder="0,00"
            keyboardType="numeric"
            value={incomeText}
            onChangeText={(text) => {
              setIncomeText(maskCurrencyInput(text));
              setIncomeSuccess(false);
            }}
          />
          <Button
            label={incomeSuccess ? 'Renda salva! ✓' : 'Salvar renda'}
            variant={incomeSuccess ? 'secondary' : 'primary'}
            onPress={handleSaveIncome}
            loading={savingIncome}
          />
        </Card>

        {/* Preferências do App */}
        <Card style={styles.cardSection}>
          <SectionHeader title="Preferências" subtitle="Personalize sua experiência" />

          {/* Toggle Modo Escuro */}
          <View style={[styles.prefRow, { borderBottomColor: colors.divider }]}>
            <View style={styles.prefIcon}>
              <Ionicons name={isDark ? 'moon' : 'sunny-outline'} size={18} color={colors.greenDark} />
            </View>
            <View style={styles.prefTexts}>
              <Text style={[styles.prefLabel, { color: colors.ink }]}>Modo Escuro</Text>
              <Text style={[styles.prefSub, { color: colors.muted }]}>Altera aparência do app</Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: colors.border, true: colors.green }}
              thumbColor={colors.white}
            />
          </View>

          {/* Toggle Notificações */}
          <View style={styles.prefRow}>
            <View style={styles.prefIcon}>
              <Ionicons name="notifications-outline" size={18} color={colors.greenDark} />
            </View>
            <View style={styles.prefTexts}>
              <Text style={[styles.prefLabel, { color: colors.ink }]}>Lembrete Diário</Text>
              <Text style={[styles.prefSub, { color: colors.muted }]}>Receba dicas às 21h</Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={handleToggleNotifications}
              trackColor={{ false: colors.border, true: colors.green }}
              thumbColor={colors.white}
            />
          </View>
        </Card>

        {/* Assistente Dindim AI */}
        <Card style={styles.assistantCard}>
          <View style={styles.assistantRow}>
            <Dindim pose="front" size={56} animated={false} />
            <View style={styles.assistantTextContainer}>
              <Text style={styles.assistantTitle}>Conversar com o Dindim 💬</Text>
              <Text style={styles.assistantSubtitle}>
                Tire dúvidas, peça dicas e analise suas contas em tempo real com a IA do Poupi.
              </Text>
            </View>
          </View>
          <Button
            label="Iniciar conversa"
            variant="secondary"
            icon="chatbubbles-outline"
            onPress={() => router.push('/chat-dindim')}
          />
        </Card>

        {/* Botão de Sair */}
        <View style={styles.footerAction}>
          <Button
            label="Sair do aplicativo"
            variant="danger"
            icon="log-out-outline"
            onPress={handleSignOut}
          />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingVertical: spacing.lg,
    gap: spacing.xl,
  },
  userCard: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: radius.pill,
    backgroundColor: colors.greenSoft,
    borderWidth: 2,
    borderColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
    ...shadow.card,
  },
  avatarText: {
    fontSize: fontSize.xxl,
    fontWeight: '800',
    color: colors.greenDark,
  },
  userName: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.ink,
  },
  userEmail: {
    fontSize: fontSize.sm,
    color: colors.muted,
  },
  section: {
    gap: spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  statBox: {
    flex: 1,
    minWidth: 140,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    alignItems: 'center',
    gap: spacing.xs,
  },
  statValue: {
    fontSize: fontSize.xxl,
    fontWeight: '800',
    color: colors.ink,
  },
  statLabel: {
    fontSize: fontSize.xs,
    color: colors.muted,
    fontWeight: '600',
  },
  statBoxFull: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.greenSoft,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.greenBorder,
    padding: spacing.md,
  },
  statFullTexts: {
    flex: 1,
    gap: 2,
  },
  statFullTitle: {
    fontSize: fontSize.xs,
    color: colors.greenDark,
    fontWeight: '600',
  },
  statFullValue: {
    fontSize: fontSize.md,
    fontWeight: '800',
    color: colors.greenDeep,
  },
  cardSection: {
    gap: spacing.md,
  },
  assistantCard: {
    gap: spacing.md,
    backgroundColor: colors.yellowSoft,
    borderColor: colors.yellowBorder,
  },
  assistantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  assistantTextContainer: {
    flex: 1,
    gap: 2,
  },
  assistantTitle: {
    fontSize: fontSize.md,
    fontWeight: '800',
    color: colors.ink,
  },
  assistantSubtitle: {
    fontSize: fontSize.xs,
    color: colors.muted,
    lineHeight: 18,
  },
  footerAction: {
    marginTop: spacing.md,
  },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderColor: 'transparent',
  },
  prefIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    backgroundColor: 'rgba(76, 175, 80, 0.12)',
  },
  prefTexts: {
    flex: 1,
    gap: 2,
  },
  prefLabel: {
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  prefSub: {
    fontSize: fontSize.xs,
  },
});
