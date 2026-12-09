import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import {
  formatDateID,
  formatRelativeTime,
  formatRupiah,
  formatTimeID,
  getCurrentBalance,
  getSortedTransactions,
  isDeviceOnline,
  toLocalDateKey,
  useDemoStore,
  VALID_DENOMINATIONS,
} from '../data/demoStore';
import { CARD_SHADOW, COLORS, MONO_FONT } from '../theme/colors';
import { DemoBanner } from '../components/DemoBanner';
import { StatusBadge } from '../components/StatusBadge';
import { SimpleBarChart } from '../components/Charts';

export default function DashboardScreen() {
  const navigation = useNavigation();
  const { state, simulateTransaction } = useDemoStore();
  const [simVisible, setSimVisible] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 15000);
    return () => clearInterval(timer);
  }, []);

  const sorted = useMemo(() => getSortedTransactions(state.transactions, 'desc'), [state.transactions]);
  const balance = useMemo(() => getCurrentBalance(state.transactions), [state.transactions]);
  const online = isDeviceOnline(state.device);

  const todayKey = toLocalDateKey(new Date());
  const todayValid = state.transactions.filter(
    (t) =>
      t.transaction_type === 'deposit' &&
      t.detection_status === 'valid' &&
      toLocalDateKey(t.created_at) === todayKey
  );
  const todayIncome = todayValid.reduce((sum, t) => sum + t.amount, 0);

  const validCount = state.transactions.filter((t) => t.detection_status === 'valid').length;
  const unknownCount = state.transactions.filter((t) => t.detection_status === 'unknown').length;

  const target = state.settings.target_savings || 1;
  const maxBal = state.settings.max_balance || 1;
  const pct = Math.min(100, Math.round((balance / target) * 100));

  const last7DaysData = useMemo(() => {
    const list = [];
    for (let i = 6; i >= 0; i--) {
      const dt = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const key = toLocalDateKey(dt);
      const sum = state.transactions
        .filter(
          (t) =>
            t.transaction_type === 'deposit' &&
            t.detection_status === 'valid' &&
            toLocalDateKey(t.created_at) === key
        )
        .reduce((acc, t) => acc + t.amount, 0);
      list.push({
        label: dt.toLocaleDateString('id-ID', { day: '2-digit', month: 'numeric' }),
        value: sum,
      });
    }
    return list;
  }, [state.transactions]);

  const latestSync = sorted.length ? sorted[0].created_at : state.device.last_seen;

  const handleSimulate = (amount) => {
    const res = simulateTransaction(amount);
    setSimVisible(false);
    if (res.isValid) {
      Alert.alert('Simulasi Berhasil (DEMO)', `Uang masuk ${formatRupiah(amount)} ditambahkan ke saldo.`);
    } else {
      Alert.alert(
        'Deteksi UNKNOWN (DEMO)',
        'Pembacaan ditolak sebagai UNKNOWN. Saldo tidak bertambah.'
      );
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>Smart-PettyCash</Text>
            <Text style={styles.headerSub}>Pembaruan: {formatTimeID(latestSync)} ({formatRelativeTime(latestSync)})</Text>
          </View>
          <StatusBadge
            label={online ? 'Online' : 'Offline'}
            variant={online ? 'success' : 'danger'}
            showDot
          />
        </View>

        <DemoBanner
          message="Mode DEMO aktif: data tersimpan lokal di perangkat."
          actionLabel="Simulasi"
          onAction={() => setSimVisible(true)}
        />

        {/* Hero Balance Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View style={styles.heroLabelRow}>
              <Ionicons name="wallet-outline" size={16} color={COLORS.sky400} />
              <Text style={styles.heroLabel}>Total Saldo Celengan (DEMO)</Text>
            </View>
            <StatusBadge
              label={
                balance >= maxBal
                  ? 'Melebihi Batas'
                  : balance >= maxBal * 0.85
                    ? 'Mendekati Batas'
                    : `Batas ${formatRupiah(maxBal)}`
              }
              variant={balance >= maxBal ? 'danger' : balance >= maxBal * 0.85 ? 'warning' : 'info'}
            />
          </View>

          <Text style={styles.heroAmount}>{formatRupiah(balance)}</Text>

          <View style={styles.progressBox}>
            <View style={styles.progressMeta}>
              <Text style={styles.progressLabel}>Target: {formatRupiah(target)}</Text>
              <Text style={styles.progressPct}>{pct}%</Text>
            </View>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${pct}%`,
                    backgroundColor: balance >= maxBal ? COLORS.warning500 : COLORS.sky400,
                  },
                ]}
              />
            </View>
          </View>
        </View>

        {/* KPI Row */}
        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <View style={styles.kpiTop}>
              <Text style={styles.kpiLabel}>Masuk Hari Ini</Text>
              <View style={[styles.kpiIcon, { backgroundColor: COLORS.success100 }]}>
                <Ionicons name="trending-up" size={18} color={COLORS.success600} />
              </View>
            </View>
            <Text style={styles.kpiVal}>{formatRupiah(todayIncome)}</Text>
            <Text style={styles.kpiFoot}>{todayValid.length} transaksi valid</Text>
          </View>

          <View style={styles.kpiCard}>
            <View style={styles.kpiTop}>
              <Text style={styles.kpiLabel}>Total Transaksi</Text>
              <View style={[styles.kpiIcon, { backgroundColor: COLORS.sky100 }]}>
                <Ionicons name="layers-outline" size={18} color={COLORS.blue600} />
              </View>
            </View>
            <Text style={styles.kpiVal}>{state.transactions.length}</Text>
            <Text style={styles.kpiFoot}>
              {validCount} valid · {unknownCount} unknown
            </Text>
          </View>
        </View>

        {/* Chart 7 Days */}
        <View style={styles.card}>
          <View style={styles.cardHead}>
            <View>
              <Text style={styles.cardTitle}>Pemasukan 7 Hari Terakhir</Text>
              <Text style={styles.cardDesc}>Akumulasi nominal uang valid (DEMO)</Text>
            </View>
            <TouchableOpacity onPress={() => navigation.navigate('Statistik')}>
              <Text style={styles.linkText}>Detail</Text>
            </TouchableOpacity>
          </View>
          <SimpleBarChart data={last7DaysData} />
        </View>

        {/* Device Summary */}
        <View style={styles.card}>
          <View style={styles.cardHead}>
            <View>
              <Text style={styles.cardTitle}>Perangkat ESP32</Text>
              <Text style={styles.cardDesc}>{state.device.device_name}</Text>
            </View>
            <TouchableOpacity onPress={() => navigation.navigate('Perangkat')}>
              <Text style={styles.linkText}>Monitor</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.specRow}>
            <Text style={styles.specKey}>Device ID</Text>
            <Text style={styles.specValMono}>{state.device.device_id}</Text>
          </View>
          <View style={styles.specRow}>
            <Text style={styles.specKey}>WiFi &amp; Sinyal</Text>
            <Text style={styles.specVal}>{state.device.wifi_ssid} ({state.device.wifi_rssi} dBm)</Text>
          </View>
          <View style={[styles.specRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
            <Text style={styles.specKey}>Komunikasi Terakhir</Text>
            <Text style={styles.specVal}>{formatRelativeTime(state.device.last_seen)}</Text>
          </View>
        </View>

        {/* Recent Transactions */}
        <View style={styles.card}>
          <View style={styles.cardHead}>
            <View>
              <Text style={styles.cardTitle}>Transaksi Terakhir</Text>
              <Text style={styles.cardDesc}>5 aktivitas deteksi terbaru</Text>
            </View>
            <TouchableOpacity onPress={() => navigation.navigate('Transaksi')}>
              <Text style={styles.linkText}>Semua</Text>
            </TouchableOpacity>
          </View>

          {sorted.slice(0, 5).map((tx) => {
            const isReset = tx.transaction_type === 'reset';
            const isUnknown = tx.detection_status === 'unknown';
            return (
              <View key={tx.id} style={styles.txItem}>
                <View style={styles.txLeft}>
                  <View
                    style={[
                      styles.txIcon,
                      {
                        backgroundColor: isReset
                          ? COLORS.warning100
                          : isUnknown
                            ? COLORS.danger100
                            : COLORS.sky100,
                      },
                    ]}
                  >
                    <Ionicons
                      name={isReset ? 'refresh' : isUnknown ? 'alert-circle' : 'arrow-down'}
                      size={17}
                      color={
                        isReset
                          ? COLORS.warning600
                          : isUnknown
                            ? COLORS.danger600
                            : COLORS.blue600
                      }
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.txTitle}>
                      {isReset ? 'Reset Saldo' : isUnknown ? 'UNKNOWN (Ditolak)' : 'Uang Masuk'}
                    </Text>
                    <Text style={styles.txSub}>
                      {tx.id} · {formatDateID(tx.created_at)} {formatTimeID(tx.created_at)}
                    </Text>
                  </View>
                </View>
                <View style={styles.txRight}>
                  <Text
                    style={[
                      styles.txAmount,
                      {
                        color: isReset
                          ? COLORS.warning600
                          : isUnknown
                            ? COLORS.danger600
                            : COLORS.success600,
                      },
                    ]}
                  >
                    {isUnknown ? 'Rp0' : (tx.amount > 0 ? '+' : '') + formatRupiah(tx.amount)}
                  </Text>
                  <Text style={styles.txSub}>Saldo {formatRupiah(tx.balance_after)}</Text>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* Simulation Modal */}
      <Modal visible={simVisible} transparent animationType="fade" onRequestClose={() => setSimVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Simulasi Uang Masuk (DEMO)</Text>
            <Text style={styles.modalDesc}>
              Pilih nominal hasil deteksi sensor untuk menguji pembaruan saldo dan riwayat.
            </Text>

            <View style={styles.denomGrid}>
              {VALID_DENOMINATIONS.map((nominal) => (
                <TouchableOpacity
                  key={nominal}
                  style={styles.denomBtn}
                  onPress={() => handleSimulate(nominal)}
                >
                  <Text style={styles.denomBtnText}>{formatRupiah(nominal)}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={[styles.denomBtn, styles.unknownBtn]}
              onPress={() => handleSimulate(0)}
            >
              <Text style={styles.unknownBtnText}>Simulasi UNKNOWN (Tidak Dikenali)</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.closeBtn} onPress={() => setSimVisible(false)}>
              <Text style={styles.closeBtnText}>Tutup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bgPage },
  container: { padding: 16, paddingBottom: 28 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerTitle: { fontSize: 21, fontWeight: '800', color: COLORS.navy900 },
  headerSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  heroCard: {
    backgroundColor: COLORS.navy900,
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
    ...CARD_SHADOW,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  heroLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  heroLabel: { color: '#BAE6FD', fontSize: 12, fontWeight: '600' },
  heroAmount: {
    fontFamily: MONO_FONT,
    fontSize: 30,
    fontWeight: '800',
    color: COLORS.white,
    marginVertical: 12,
  },
  progressBox: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    padding: 12,
  },
  progressMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: { color: '#E2E8F0', fontSize: 12 },
  progressPct: { fontFamily: MONO_FONT, color: COLORS.white, fontSize: 12, fontWeight: '700' },
  progressTrack: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 999 },
  kpiRow: { flexDirection: 'row', gap: 12, marginBottom: 14 },
  kpiCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    ...CARD_SHADOW,
  },
  kpiTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kpiLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  kpiIcon: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiVal: {
    fontFamily: MONO_FONT,
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.navy900,
    marginTop: 10,
  },
  kpiFoot: { fontSize: 11, color: COLORS.textMuted, marginTop: 4 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 14,
    ...CARD_SHADOW,
  },
  cardHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.navy900 },
  cardDesc: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  linkText: { fontSize: 13, fontWeight: '700', color: COLORS.blue600 },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 10,
  },
  specKey: { fontSize: 13, color: COLORS.textMuted },
  specVal: { fontSize: 13, fontWeight: '600', color: COLORS.navy900, textAlign: 'right', flex: 1 },
  specValMono: { fontFamily: MONO_FONT, fontSize: 13, fontWeight: '700', color: COLORS.navy900 },
  txItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 8,
  },
  txLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  txIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txTitle: { fontSize: 13, fontWeight: '700', color: COLORS.navy900 },
  txSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  txRight: { alignItems: 'flex-end' },
  txAmount: { fontFamily: MONO_FONT, fontSize: 13, fontWeight: '800' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(6,19,37,0.58)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: { fontSize: 17, fontWeight: '800', color: COLORS.navy900 },
  modalDesc: { fontSize: 13, color: COLORS.textSecondary, marginTop: 6, marginBottom: 14 },
  denomGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  denomBtn: {
    width: '48%',
    backgroundColor: COLORS.sky50,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  denomBtnText: { fontFamily: MONO_FONT, fontWeight: '700', color: COLORS.navy900, fontSize: 13 },
  unknownBtn: {
    width: '100%',
    backgroundColor: COLORS.danger100,
    borderColor: '#FECACA',
    marginBottom: 12,
  },
  unknownBtnText: { fontWeight: '700', color: COLORS.danger600, fontSize: 13 },
  closeBtn: {
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: COLORS.bgSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  closeBtnText: { fontWeight: '700', color: COLORS.textSecondary },
});
