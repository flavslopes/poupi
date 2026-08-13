import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from '@/contexts/auth-context';
import { BudgetProvider } from '@/contexts/budget-context';
import { FinanceProvider } from '@/contexts/finance-context';
import { ThemeProvider, useTheme } from '@/contexts/theme-context';
import {
  requestPermission,
  scheduleDailyReminder,
} from '@/services/notifications';

/** Bootstrap de notificações — executado após o usuário estar autenticado. */
function NotificationSetup() {
  const { user } = useAuth();

  useEffect(() => {
    async function setup() {
      const granted = await requestPermission();
      if (granted && user) {
        await scheduleDailyReminder(user.name);
      }
    }
    setup();
  }, [user]);

  return null;
}

/** Stack adaptado ao tema atual. */
function ThemedStack() {
  const { isDark, colors } = useTheme();

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'slide_from_right',
        }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="nova-transacao"
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
        <Stack.Screen
          name="nova-meta"
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
        <Stack.Screen
          name="categoria-limite"
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
        <Stack.Screen name="meta/[id]" />
        <Stack.Screen name="chat-dindim" />
        <Stack.Screen name="contas-fixas" />
        <Stack.Screen
          name="nova-conta-fixa"
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <AuthProvider>
            <FinanceProvider>
              <BudgetProvider>
                <NotificationSetup />
                <ThemedStack />
              </BudgetProvider>
            </FinanceProvider>
          </AuthProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
