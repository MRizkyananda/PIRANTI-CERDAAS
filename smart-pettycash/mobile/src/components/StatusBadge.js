import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../theme/colors';

const VARIANT_STYLES = {
  success: { bg: COLORS.success100, text: COLORS.success600, dot: COLORS.success500 },
  danger: { bg: COLORS.danger100, text: COLORS.danger600, dot: COLORS.danger500 },
  warning: { bg: COLORS.warning100, text: COLORS.warning600, dot: COLORS.warning500 },
  info: { bg: COLORS.sky100, text: COLORS.blue600, dot: COLORS.sky500 },
  neutral: { bg: '#F1F5F9', text: COLORS.textSecondary, dot: COLORS.textMuted },
};

export function StatusBadge({ label, variant = 'neutral', showDot = false }) {
  const theme = VARIANT_STYLES[variant] || VARIANT_STYLES.neutral;
  return (
    <View style={[styles.badge, { backgroundColor: theme.bg }]}>
      {showDot ? <View style={[styles.dot, { backgroundColor: theme.dot }]} /> : null}
      <Text style={[styles.text, { color: theme.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 999,
  },
  text: {
    fontSize: 11,
    fontWeight: '700',
  },
});
