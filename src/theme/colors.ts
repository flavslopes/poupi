/**
 * Paleta oficial do Poupi.
 * Extraída do logo: fundo branco + verde do porquinho + amarelo da moeda.
 */
export const colors = {
  // Base
  white: '#FFFFFF',
  background: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceMuted: '#F6FAF6',

  // Verde (cor principal da marca)
  green: '#4CAF50',
  greenDark: '#2E7D32',
  greenDeep: '#1B5E20',
  greenLight: '#7FC567',
  greenSoft: '#E8F5E9',
  greenBorder: '#C8E6C9',

  // Amarelo (cor de destaque / moeda)
  yellow: '#F9CF3B',
  yellowDark: '#C19608',
  yellowLight: '#FFE082',
  yellowSoft: '#FFF8E1',
  yellowBorder: '#FCE9A8',

  // Texto
  ink: '#1B2A24',
  inkSoft: '#4A5B52',
  muted: '#7C8C83',
  placeholder: '#A8B5AD',

  // Estrutura
  border: '#E4EDE6',
  divider: '#EFF4F0',

  // Semânticos
  income: '#4CAF50',
  expense: '#E5533D',
  expenseSoft: '#FDECE8',
  danger: '#D6432C',
  info: '#3E7BB6',

  // Sombra
  shadow: '#1B2A24',
} as const;

export type ColorName = keyof typeof colors;
