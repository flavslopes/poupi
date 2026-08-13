import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { Goal, MonthSummary, User } from '@/types';

// Configura como as notificações se comportam quando o app está em foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const DAILY_REMINDER_ID = 'poupi-daily-reminder';

// ─── Permissão ───────────────────────────────────────────────────────────────

export async function requestPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

// ─── Lembrete diário às 21h ───────────────────────────────────────────────────

export async function scheduleDailyReminder(userName?: string): Promise<void> {
  if (Platform.OS === 'web') return;

  // Cancela qualquer lembrete anterior com o mesmo ID
  await cancelDailyReminder();

  const name = userName ? userName.split(' ')[0] : 'usuário';

  await Notifications.scheduleNotificationAsync({
    identifier: DAILY_REMINDER_ID,
    content: {
      title: '🐷 Hora de anotar!',
      body: `Olá, ${name}! Anotou os gastos de hoje?`,
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 21,
      minute: 0,
    },
  });
}

export async function cancelDailyReminder(): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.cancelScheduledNotificationAsync(DAILY_REMINDER_ID).catch(() => {});
}

// ─── Alerta de orçamento (80% da renda) ──────────────────────────────────────

let _lastBudgetAlertMonth = '';

export async function checkBudgetAlert(
  summary: MonthSummary,
  user: User | null,
  currentMonth: string,
): Promise<void> {
  if (Platform.OS === 'web' || !user?.monthlyIncome) return;
  if (_lastBudgetAlertMonth === currentMonth) return; // Dispara no máximo 1x/mês

  const pct = user.monthlyIncome > 0 ? (summary.expense / user.monthlyIncome) * 100 : 0;

  if (pct >= 80) {
    _lastBudgetAlertMonth = currentMonth;
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '⚠️ Atenção aos gastos!',
        body: `Você já usou ${Math.round(pct)}% da sua renda mensal. Tome cuidado!`,
        sound: true,
      },
      trigger: null, // Imediata
    });
  }
}

// ─── Alerta 3 dias antes do prazo de uma meta ────────────────────────────────

export async function scheduleGoalDeadlineAlert(goal: Goal): Promise<void> {
  if (Platform.OS === 'web' || !goal.deadline) return;
  if (goal.completedAt) return; // Meta já concluída

  const deadline = new Date(goal.deadline);
  const alertDate = new Date(deadline);
  alertDate.setDate(alertDate.getDate() - 3);
  alertDate.setHours(9, 0, 0, 0);

  if (alertDate <= new Date()) return; // Data já passou

  const identifier = `goal-deadline-${goal.id}`;
  await Notifications.cancelScheduledNotificationAsync(identifier).catch(() => {});

  await Notifications.scheduleNotificationAsync({
    identifier,
    content: {
      title: '🎯 Meta se aproximando!',
      body: `Sua meta "${goal.title}" vence em 3 dias. Continue firme!`,
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: alertDate,
    },
  });
}

export async function cancelGoalDeadlineAlert(goalId: string): Promise<void> {
  if (Platform.OS === 'web') return;
  const identifier = `goal-deadline-${goalId}`;
  await Notifications.cancelScheduledNotificationAsync(identifier).catch(() => {});
}
