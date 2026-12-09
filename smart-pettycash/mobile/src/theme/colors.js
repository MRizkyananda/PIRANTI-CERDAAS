import { Platform } from 'react-native';

export const COLORS = {
  navy950: '#061325',
  navy900: '#0B1F3A',
  navy800: '#132D52',
  navy700: '#1B3D6E',
  blue600: '#2563EB',
  blue500: '#3B82F6',
  sky500: '#0EA5E9',
  sky400: '#38BDF8',
  sky100: '#E0F2FE',
  sky50: '#F0F9FF',

  bgPage: '#F4F7FB',
  bgSurface: '#FFFFFF',
  bgSubtle: '#F8FAFC',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',

  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',

  success600: '#059669',
  success500: '#10B981',
  success100: '#D1FAE5',

  warning600: '#D97706',
  warning500: '#F59E0B',
  warning100: '#FEF3C7',

  danger600: '#DC2626',
  danger500: '#EF4444',
  danger100: '#FEE2E2',

  white: '#FFFFFF',
};

export const MONO_FONT = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
});

export const CARD_SHADOW = Platform.select({
  ios: {
    shadowColor: '#0B1F3A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
  },
  android: {
    elevation: 3,
  },
  default: {},
});
