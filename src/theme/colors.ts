import { useColorScheme } from 'react-native';

export const COLORS = {
  primary: '#6C63FF',
  primaryDim: '#4F49CC',
  primaryBg: '#6C63FF22',
  gold: '#FFD60A',
  goldBg: '#FFD60A22',
  success: '#32D74B',
  danger: '#FF453A',
  warning: '#FF9F0A',

  darkBg: '#0F0F1A',
  darkSurface: '#171727',
  darkCard: '#1E1E30',
  darkBorder: '#2A2A42',

  lightBg: '#F2F2F7',
  lightSurface: '#FFFFFF',
  lightCard: '#EBEBF0',
  lightBorder: '#D1D1D8',

  white: '#FFFFFF',
  gray400: '#8E8EA0',
  gray600: '#636375',
} as const;

export interface ThemeColors {
  background: string;
  surface: string;
  card: string;
  border: string;
  onBackground: string;
  onSurface: string;
  onSurfaceVariant: string;
  outline: string;
  inputBg: string;
}

export function useThemeColors(): ThemeColors {
  const dark = useColorScheme() === 'dark';
  return {
    background:       dark ? COLORS.darkBg       : COLORS.lightBg,
    surface:          dark ? COLORS.darkSurface   : COLORS.lightSurface,
    card:             dark ? COLORS.darkCard       : COLORS.lightCard,
    border:           dark ? COLORS.darkBorder     : COLORS.lightBorder,
    onBackground:     dark ? COLORS.white          : '#0F0F1A',
    onSurface:        dark ? '#E5E5F0'             : '#1E1E30',
    onSurfaceVariant: dark ? COLORS.gray400        : COLORS.gray600,
    outline:          dark ? '#3A3A55'             : '#C0C0D0',
    inputBg:          dark ? COLORS.darkSurface    : COLORS.white,
  };
}
