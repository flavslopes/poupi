import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { PoupiLogo } from '@/components/dindim';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Screen } from '@/components/ui/screen';
import { useAuth } from '@/contexts/auth-context';
import { colors, fontSize, spacing } from '@/theme';
import { maskCurrencyInput, parseCurrencyInput } from '@/utils/format';

export default function CadastroScreen() {
  const router = useRouter();
  const { signUp } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [monthlyIncomeText, setMonthlyIncomeText] = useState('');
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    form?: string;
  }>({});
  const [loading, setLoading] = useState(false);

  function validate() {
    const next: typeof errors = {};
    if (!name.trim()) {
      next.name = 'Informe seu nome.';
    }
    if (!email.trim()) {
      next.email = 'Informe seu e-mail.';
    } else if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      next.email = 'E-mail inválido.';
    }
    if (!password) {
      next.password = 'Informe sua senha.';
    } else if (password.length < 6) {
      next.password = 'A senha deve ter no mínimo 6 caracteres.';
    }
    if (!confirmPassword) {
      next.confirmPassword = 'Confirme sua senha.';
    } else if (confirmPassword !== password) {
      next.confirmPassword = 'As senhas não coincidem.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit() {
    if (!validate()) return;
    setLoading(true);
    try {
      const parsedIncome = monthlyIncomeText ? parseCurrencyInput(monthlyIncomeText) : undefined;
      await signUp({
        name: name.trim(),
        email: email.trim(),
        password,
        monthlyIncome: parsedIncome,
      });
      router.replace('/(tabs)');
    } catch (error) {
      setErrors({ form: error instanceof Error ? error.message : 'Não foi possível criar a conta.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <PoupiLogo width={130} />
            <Text style={styles.title}>Boas-vindas ao Poupi!</Text>
            <Text style={styles.subtitle}>
              Crie sua conta para começar a organizar seu dinheiro de forma simples com o Dindim.
            </Text>
          </View>

          <View style={styles.form}>
            <Input
              label="Seu nome"
              icon="person-outline"
              placeholder="Como quer ser chamado?"
              autoCapitalize="words"
              value={name}
              onChangeText={(text) => {
                setName(text);
                setErrors((current) => ({ ...current, name: undefined, form: undefined }));
              }}
              error={errors.name}
            />

            <Input
              label="E-mail"
              icon="mail-outline"
              placeholder="voce@email.com"
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                setErrors((current) => ({ ...current, email: undefined, form: undefined }));
              }}
              error={errors.email}
            />

            <Input
              label="Senha"
              icon="lock-closed-outline"
              placeholder="Mínimo de 6 caracteres"
              secure
              autoComplete="new-password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                setErrors((current) => ({ ...current, password: undefined, form: undefined }));
              }}
              error={errors.password}
            />

            <Input
              label="Confirmar senha"
              icon="lock-closed-outline"
              placeholder="Digite a senha novamente"
              secure
              autoComplete="new-password"
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                setErrors((current) => ({ ...current, confirmPassword: undefined, form: undefined }));
              }}
              error={errors.confirmPassword}
            />

            <Input
              label="Quanto você recebe por mês? (opcional)"
              icon="cash-outline"
              prefix="R$ "
              placeholder="0,00"
              keyboardType="numeric"
              value={monthlyIncomeText}
              onChangeText={(text) => {
                setMonthlyIncomeText(maskCurrencyInput(text));
              }}
              hint="Você pode alterar isso mais tarde no seu perfil."
            />

            {errors.form && <Text style={styles.formError}>{errors.form}</Text>}

            <Button label="Criar minha conta" onPress={handleSubmit} loading={loading} size="lg" />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Já tem uma conta?</Text>
            <Link href="/(auth)/login" style={styles.link}>
              Fazer login
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: spacing.xl,
    paddingVertical: spacing.xl,
  },
  header: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: '800',
    color: colors.ink,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  subtitle: {
    fontSize: fontSize.sm,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 320,
  },
  form: {
    gap: spacing.md,
  },
  formError: {
    fontSize: fontSize.sm,
    color: colors.expense,
    fontWeight: '600',
    textAlign: 'center',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  footerText: {
    fontSize: fontSize.sm,
    color: colors.muted,
  },
  link: {
    fontSize: fontSize.sm,
    fontWeight: '800',
    color: colors.green,
  },
});
