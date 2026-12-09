import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';

export function DemoBanner({ message, actionLabel, onAction }) {
  return (
    <View style={styles.banner}>
      <View style={styles.left}>
        <View style={styles.pill}>
          <Text style={styles.pillText}>MODE DEMO</Text>
        </View>
        <Text style={styles.msg} numberOfLines={2}>
          {message || 'Data simulasi lokal (Tahap 2 sebelum integrasi Supabase).'}
        </Text>
      </View>
      {actionLabel && onAction ? (
        <TouchableOpacity style={styles.btn} onPress={onAction} activeOpacity={0.8}>
          <Ionicons name="add-circle-outline" size={15} color={COLORS.navy900} />
          <Text style={styles.btnText}>{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: COLORS.sky50,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    flexWrap: 'wrap',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    minWidth: 180,
  },
  pill: {
    backgroundColor: COLORS.navy900,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  pillText: {
    color: COLORS.sky400,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  msg: {
    color: COLORS.navy900,
    fontSize: 12,
    flex: 1,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  btnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.navy900,
  },
});
