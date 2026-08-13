import { Redirect } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { PoupiLogo } from '@/components/dindim';
import { useAuth } from '@/contexts/auth-context';
import { colors, fontSize, spacing } from '@/theme';

/** Porta de entrada: decide entre login e app conforme a sessão salva. */
export default function Index() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.container}>
        <PoupiLogo width={160} />
        <ActivityIndicator color={colors.green} />
        <Text style={styles.text}>Organizando suas finanças…</Text>
      </View>
    );
  }

  return <Redirect href={user ? '/(tabs)' : '/(auth)/login'} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    gap: spacing.lg,
  },
  text: {
    fontSize: fontSize.sm,
    color: colors.muted,
    fontWeight: '600',
  },
});
