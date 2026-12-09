import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  formatRupiah,
  toLocalDateKey,
  useDemoStore,
  VALID_DENOMINATIONS,
} from '../data/demoStore';
import { CARD_SHADOW, COLORS, MONO_FONT } from '../theme/colors';
import { DemoBanner } from '../components/DemoBanner';
import { DenominationDonut, SimpleBarChart, SimpleLineChart } from '../components/Charts';

const DENOM_COLORS = ['#93C5FD', '#38BDF8', '#2563EB', '#1D4ED8', '#0B1F3A', '#10B981'];

function getWeekStart(date) {
  const dt = new Date(date);
  const day = dt.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  dt.setDate(dt.getDate() + diff);
  dt.setHours(0, 0, 0, 0);
  return dt;
}

export default function StatisticsScreen() {
  const { state } = useDemoStore();

  const stats = useMemo(() => {
    const deposits = state.transactions.filter((t) => t.transaction_type === 'deposit');
    const valid = deposits.filter((t) => t.detection_status === 'valid');
    const unknown = deposits.filter((t) => t.detection_status === 'unknown');
    const totalInflow = valid.reduce((sum, t) => sum + t.amount, 0);

    const counts = {};
    valid.forEach((t) => {
      counts[t.amount] = (counts[t.amount] || 0) + 1;
    });
    const topEntry = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    const rate = deposits.length ? Math.round((valid.length / deposits.length) * 100) : 0;

    // 1. Daily (7 hari)
    const daily = [];
    for (let i = 6; i >= 0; i--) {
      const dt = new Date(Date.now() - i * 86400000);
      const key = toLocalDateKey(dt);
      daily.push({
        label: dt.toLocaleDateString('id-ID', { day: '2-digit', month: 'numeric' }),
        value: valid
          .filter((t) => toLocalDateKey(t.created_at) === key)
          .reduce((s, t) => s + t.amount, 0),
      });
    }

    // 2. Weekly (6 minggu)
    const weekly = [];
    const thisWeek = getWeekStart(new Date());
    for (let i = 5; i >= 0; i--) {
      const start = new Date(thisWeek);
      start.setDate(start.getDate() - i * 7);
      const end = new Date(start);
      end.setDate(end.getDate() + 7);
      weekly.push({
        label: `M${6 - i}`,
        value: valid
          .filter((t) => {
            const ts = new Date(t.created_at).getTime();
            return ts >= start.getTime() && ts < end.getTime();
          })
          .reduce((s, t) => s + t.amount, 0),
      });
    }

    // 3. Monthly (6 bulan)
    const monthly = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
      monthly.push({
        label: dt.toLocaleDateString('id-ID', { month: 'short' }),
        value: valid
          .filter((t) => {
            const d = new Date(t.created_at);
            return d.getFullYear() === dt.getFullYear() && d.getMonth() === dt.getMonth();
          })
          .reduce((s, t) => s + t.amount, 0),
      });
    }

    // 4. Denomination distribution
    const denomItems = VALID_DENOMINATIONS.map((val, idx) => ({
      label: formatRupiah(val),
      count: valid.filter((t) => t.amount === val).length,
      color: DENOM_COLORS[idx % DENOM_COLORS.length],
    }));

    return {
      totalInflow,
      validCount: valid.length,
      unknownCount: unknown.length,
      topDenom: topEntry ? formatRupiah(Number(topEntry[0])) : '-',
      topDenomCount: topEntry ? topEntry[1] : 0,
      rate,
      daily,
      weekly,
      monthly,
      denomItems,
    };
  }, [state.transactions]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.headerTitle}>Statistik Keuangan</Text>
        <Text style={styles.headerSub}>Ringkasan tren pemasukan dan distribusi nominal uang</Text>

        <View style={{ marginTop: 12 }}>
          <DemoBanner message="Seluruh grafik dihitung dari data simulasi lokal (Mode DEMO)." />
        </View>

        <View style={styles.kpiGrid}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Total Pemasukan</Text>
            <Text style={styles.kpiVal}>{formatRupiah(stats.totalInflow)}</Text>
            <Text style={styles.kpiFoot}>{stats.validCount} lembar valid</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Nominal Terbanyak</Text>
            <Text style={styles.kpiVal}>{stats.topDenom}</Text>
            <Text style={styles.kpiFoot}>{stats.topDenomCount} lembar masuk</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Akurasi Deteksi</Text>
            <Text style={styles.kpiVal}>{stats.rate}%</Text>
            <Text style={styles.kpiFoot}>{stats.unknownCount} kali UNKNOWN</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Pemasukan Harian (7 Hari)</Text>
          <Text style={styles.cardDesc}>Total uang valid masuk per hari</Text>
          <SimpleBarChart data={stats.daily} barColor={COLORS.blue600} />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Pemasukan Mingguan (6 Minggu)</Text>
          <Text style={styles.cardDesc}>M1 terlama hingga M6 minggu berjalan</Text>
          <SimpleLineChart data={stats.weekly} lineColor={COLORS.sky500} />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Pemasukan Bulanan (6 Bulan)</Text>
          <Text style={styles.cardDesc}>Perbandingan akumulasi per bulan</Text>
          <SimpleBarChart data={stats.monthly} barColor={COLORS.navy900} />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Distribusi Nominal Uang</Text>
          <Text style={[styles.cardDesc, { marginBottom: 14 }]}>Jumlah lembar per pecahan Rupiah</Text>
          <DenominationDonut items={stats.denomItems} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bgPage },
  container: { padding: 16, paddingBottom: 28 },
  headerTitle: { fontSize: 21, fontWeight: '800', color: COLORS.navy900 },
  headerSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  kpiGrid: { flexDirection: 'row', gap: 10, marginBottom: 14, flexWrap: 'wrap' },
  kpiCard: {
    flex: 1,
    minWidth: 102,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    ...CARD_SHADOW,
  },
  kpiLabel: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary },
  kpiVal: { fontFamily: MONO_FONT, fontSize: 15, fontWeight: '800', color: COLORS.navy900, marginTop: 6 },
  kpiFoot: { fontSize: 11, color: COLORS.textMuted, marginTop: 3 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 14,
    ...CARD_SHADOW,
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.navy900 },
  cardDesc: { fontSize: 12, color: COLORS.textMuted, marginTop: 2, marginBottom: 8 },
});
