import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';

import { colors as lightColors, type ColorName } from '@/theme/colors';

// ─── Paleta Dark ─────────────────────────────────────────────────────────────

export const darkColors = {
  // Base
  white: '#162B1C',
  background: '#0F1F16',
  surface: '#162B1C',
  surfaceMuted: '#1A3323',

  // Verde (cor principal da marca)
  green: '#4CAF50',
  greenDark: '#66BB6A',
  greenDeep: '#A5D6A7',
  greenLight: '#7FC567',
  greenSoft: '#1E3A28',
  greenBorder: '#2A5035',

  // Amarelo
  yellow: '#F9CF3B',
  yellowDark: '#FFD54F',
  yellowLight: '#FFE082',
  yellowSoft: '#2D2510',
  yellowBorder: '#4A3A15',

  // Texto
  ink: '#E8F5E9',
  inkSoft: '#A5C9AB',
  muted: '#5C7A63',
  placeholder: '#4A6652',

  // Estrutura
  border: '#2A4030',
  divider: '#1E3028',

  // Semânticos
  income: '#66BB6A',
  expense: '#EF6C4F',
  expenseSoft: '#3D1C18',
  danger: '#EF5350',
  info: '#64B5F6',

  // Sombra
  shadow: '#000000',
} as const;

export type ThemeColors = typeof lightColors;

// ─── Context ─────────────────────────────────────────────────────────────────

const STORAGE_KEY = '@poupi/theme';

interface ThemeContextValue {
  isDark: boolean;
  toggleTheme: () => void;
  colors: ThemeColors;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  // null = segue o sistema, true/false = override manual
  const [override, setOverride] = useState<boolean | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Carrega preferência salva
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((val) => {
      if (val === 'dark') setOverride(true);
      else if (val === 'light') setOverride(false);
      // null = segue o sistema
      setHydrated(true);
    });
  }, []);

  const isDark = override !== null ? override : systemScheme === 'dark';

  const toggleTheme = useCallback(() => {
    const next = !isDark;
    setOverride(next);
    AsyncStorage.setItem(STORAGE_KEY, next ? 'dark' : 'light');
  }, [isDark]);

  const themeColors = useMemo<ThemeColors>(
    () => (isDark ? (darkColors as unknown as ThemeColors) : (lightColors as unknown as ThemeColors)),
    [isDark],
  );

  const value = useMemo<ThemeContextValue>(
    () => ({ isDark, toggleTheme, colors: themeColors }),
    [isDark, toggleTheme, themeColors],
  );

  // Evita flash de conteúdo antes de hidratar
  if (!hydrated) return null;

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme precisa estar dentro de <ThemeProvider>.');
  return context;
}

/** Atalho: retorna apenas as cores do tema atual. */
export function useColors(): ThemeColors {
  return useTheme().colors;
}
