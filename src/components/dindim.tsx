import { Image } from 'expo-image';
import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fontSize, radius, spacing } from '@/theme';

const ART = {
  /** Dindim segurando a moeda — usado nas telas de destaque (sem fundo). */
  coin: require('../../assets/brand/dindim-moeda.png'),
  /** Dindim de frente, sorrindo — usado em balões e estados vazios (sem fundo). */
  front: require('../../assets/brand/dindim.png'),
  /** Logo completo (porquinho + wordmark sem fundo). */
  logo: require('../../assets/brand/poupi-logo.png'),
  /** Pose alternativa Dindim (sem fundo). */
  poseAlt: require('../../assets/brand/dindim-alt.png'),
  /** Dindim com dinheiro/notas — usado em metas concluídas e conquistas (sem fundo). */
  money: require('../../assets/brand/dindim-money.png'),
  /** Super Dindim — mascote em versão super-herói. */
  super: require('../../assets/images/superdindim.png'),
} as const;

export type DindimPose = keyof typeof ART;

interface DindimProps {
  pose?: DindimPose;
  size?: number;
  /** Faz o mascote flutuar suavemente. */
  animated?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** O mascote do Poupi. */
export function Dindim({ pose = 'coin', size = 120, animated = true, style }: DindimProps) {
  const float = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!animated) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, {
          toValue: 1,
          duration: 1800,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(float, {
          toValue: 0,
          duration: 1800,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [animated, float]);

  const translateY = float.interpolate({ inputRange: [0, 1], outputRange: [0, -8] });

  return (
    <Animated.View style={[{ transform: [{ translateY }] }, style]}>
      <Image
        source={ART[pose]}
        style={{ width: size, height: size }}
        contentFit="contain"
        accessibilityLabel="Dindim, o porquinho mascote do Poupi"
        transition={200}
      />
    </Animated.View>
  );
}

interface DindimSaysProps {
  message: string;
  pose?: DindimPose;
  size?: number;
  tone?: 'green' | 'yellow';
  style?: StyleProp<ViewStyle>;
}

/** Dindim com um balão de fala — usado para dicas e mensagens motivacionais. */
export function DindimSays({
  message,
  pose = 'front',
  size = 76,
  tone = 'yellow',
  style,
}: DindimSaysProps) {
  const palette = tone === 'green' ? greenTone : yellowTone;

  return (
    <View style={[styles.saysRow, style]}>
      <Dindim pose={pose} size={size} />
      <View style={[styles.bubble, palette.bubble]}>
        <View style={[styles.bubbleTail, palette.tail]} />
        <Text style={[styles.bubbleText, palette.text]}>{message}</Text>
      </View>
    </View>
  );
}

const yellowTone = StyleSheet.create({
  bubble: { backgroundColor: colors.yellowSoft, borderColor: colors.yellowBorder },
  tail: { backgroundColor: colors.yellowSoft, borderColor: colors.yellowBorder },
  text: { color: colors.ink },
});

const greenTone = StyleSheet.create({
  bubble: { backgroundColor: colors.greenSoft, borderColor: colors.greenBorder },
  tail: { backgroundColor: colors.greenSoft, borderColor: colors.greenBorder },
  text: { color: colors.greenDeep },
});

const styles = StyleSheet.create({
  saysRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  bubble: {
    flex: 1,
    borderWidth: 1,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  bubbleTail: {
    position: 'absolute',
    left: -6,
    top: '50%',
    marginTop: -6,
    width: 12,
    height: 12,
    borderLeftWidth: 1,
    borderBottomWidth: 1,
    transform: [{ rotate: '45deg' }],
  },
  bubbleText: {
    fontSize: fontSize.sm,
    lineHeight: 20,
    fontWeight: '500',
  },
});

/** Logo do Poupi (porquinho + wordmark). */
export function PoupiLogo({ width = 180, style }: { width?: number; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={style}>
      <Image
        source={ART.logo}
        style={{ width, height: width * 1.12 }}
        contentFit="contain"
        accessibilityLabel="Poupi"
        transition={200}
      />
    </View>
  );
}
