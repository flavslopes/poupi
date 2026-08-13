import { Redirect, Stack } from 'expo-router';

import { useAuth } from '@/contexts/auth-context';
import { colors } from '@/theme';

export default function AuthLayout() {
  const { user, loading } = useAuth();

  // Quem já está logado não vê as telas de acesso.
  if (!loading && user) return <Redirect href="/(tabs)" />;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    />
  );
}
