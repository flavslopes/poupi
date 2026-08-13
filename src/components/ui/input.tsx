import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { colors, fontSize, radius, spacing } from '@/theme';

interface InputProps extends TextInputProps {
  label?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  error?: string | null;
  hint?: string;
  /** Mostra o botão de olho para senhas. */
  secure?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
  prefix?: string;
}

export function Input({
  label,
  icon,
  error,
  hint,
  secure = false,
  containerStyle,
  prefix,
  style,
  ...rest
}: InputProps) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(secure);

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label && <Text style={styles.label}>{label}</Text>}

      <View
        style={[
          styles.field,
          focused && styles.fieldFocused,
          !!error && styles.fieldError,
          rest.editable === false && styles.fieldDisabled,
        ]}>
        {icon && (
          <Ionicons
            name={icon}
            size={20}
            color={focused ? colors.green : colors.placeholder}
            style={styles.icon}
          />
        )}
        {prefix && <Text style={styles.prefix}>{prefix}</Text>}

        <TextInput
          style={[styles.input, style]}
          placeholderTextColor={colors.placeholder}
          secureTextEntry={hidden}
          onFocus={(event) => {
            setFocused(true);
            rest.onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            rest.onBlur?.(event);
          }}
          {...rest}
        />

        {secure && (
          <Pressable
            onPress={() => setHidden((value) => !value)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Mostrar senha' : 'Ocultar senha'}>
            <Ionicons
              name={hidden ? 'eye-outline' : 'eye-off-outline'}
              size={20}
              color={colors.muted}
            />
          </Pressable>
        )}
      </View>

      {(error || hint) && (
        <Text style={[styles.helper, !!error && styles.helperError]}>{error ?? hint}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.xs + 2,
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.inkSoft,
    marginLeft: spacing.xs,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    minHeight: 54,
  },
  fieldFocused: {
    borderColor: colors.green,
    backgroundColor: colors.white,
  },
  fieldError: {
    borderColor: colors.expense,
    backgroundColor: colors.white,
  },
  fieldDisabled: {
    opacity: 0.6,
  },
  icon: {
    width: 22,
  },
  prefix: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.inkSoft,
  },
  input: {
    flex: 1,
    fontSize: fontSize.md,
    color: colors.ink,
    paddingVertical: spacing.md,
  },
  helper: {
    fontSize: fontSize.xs,
    color: colors.muted,
    marginLeft: spacing.xs,
  },
  helperError: {
    color: colors.expense,
  },
});
