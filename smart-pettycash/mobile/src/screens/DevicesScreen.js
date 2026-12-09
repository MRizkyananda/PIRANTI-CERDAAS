import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  formatDateID,
  formatRelativeTime,
  formatTimeID,
  isDeviceOnline,
  useDemoStore,
} from '../data/demoStore';
import { CARD_SHADOW, COLORS, MONO_FONT } from '../theme/colors';
import { DemoBanner } from '../components/DemoBanner';
import { StatusBadge } from '../components/StatusBadge';

function getSignalLabel(rssi) {
  if (rssi >= -60) return 'Sangat Baik';
  if (rssi >= -72) return 'Baik';
  if (rssi >= -82) return 'Lemah';
  return 'Buruk';
}

export default function DevicesScreen() {
  const { state, sendHeartbeat, toggleOfflineSimulation } = useDemoStore();
  const [, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const dev = state.device;
  const online = isDeviceOnline(dev);
  const elapsedSec = Math.max(0, Math.floor((Date.now() - new Date(dev.last_seen).getTime()) / 1000));
  const totalTxFromDevice = state.transactions.filter((t) => t.device_id === dev.device_id).length;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.headerTitle}>Monitoring Perangkat</Text>
        <Text style={styles.headerSub}>Batas offline otomatis: 60 detik tanpa heartbeat</Text>

        <View style={{ marginTop: 12 }}>
          <DemoBanner message="Gunakan tombol simulasi di bawah untuk menguji deteksi offline 60 detik." />
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.primaryBtn} onPress={sendHeartbeat}>
            <Ionicons name="radio-outline" size={16} color={COLORS.white} />
            <Text style={styles.primaryBtnText}>Kirim Heartbeat</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryBtn} onPress={toggleOfflineSimulation}>
            <Ionicons name={online ? 'cloud-offline-outline' : 'wifi-outline'} size={16} color={COLORS.navy900} />
            <Text style={styles.secondaryBtnText}>{online ? 'Uji Mode Offline' : 'Kembalikan Online'}</Text>
          </TouchableOpacity>
        </View>

        {/* Identitas & Status */}
        <View style={styles.card}>
          <View style={styles.cardHead}>
            <View>
              <Text style={styles.cardTitle}>{dev.device_name}</Text>
              <Text style={styles.monoSub}>{dev.device_id}</Text>
            </View>
            <StatusBadge label={online ? 'Online' : 'Offline'} variant={online ? 'success' : 'danger'} showDot />
          </View>

          <View style={styles.specRow}>
            <Text style={styles.specKey}>Mikrokontroler</Text>
            <Text style={styles.specVal}>ESP32 DevKit V1</Text>
          </View>
          <View style={styles.specRow}>
            <Text style={styles.specKey}>Firmware</Text>
            <Text style={styles.specValMono}>{dev.firmware_version}</Text>
          </View>
          <View style={[styles.specRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
            <Text style={styles.specKey}>Total Transaksi Perangkat</Text>
            <Text style={styles.specValMono}>{totalTxFromDevice} transaksi</Text>
          </View>
        </View>

        {/* Koneksi & WiFi */}
        <View style={styles.card}>
          <Text style={[styles.cardTitle, { marginBottom: 10 }]}>Koneksi &amp; Komunikasi</Text>
          <View style={styles.specRow}>
            <Text style={styles.specKey}>WiFi SSID</Text>
            <Text style={styles.specVal}>{online ? dev.wifi_ssid : 'Terputus (Timeout)'}</Text>
          </View>
          <View style={styles.specRow}>
            <Text style={styles.specKey}>Kekuatan Sinyal</Text>
            <Text style={styles.specValMono}>
              {online ? `${dev.wifi_rssi} dBm (${getSignalLabel(dev.wifi_rssi)})` : '-'}
            </Text>
          </View>
          <View style={styles.specRow}>
            <Text style={styles.specKey}>Komunikasi Terakhir</Text>
            <Text style={styles.specVal}>
              {formatDateID(dev.last_seen)} {formatTimeID(dev.last_seen)}
            </Text>
          </View>
          <View style={[styles.specRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
            <Text style={styles.specKey}>Selisih Waktu</Text>
            <Text style={styles.specValMono}>
              {elapsedSec} detik ({formatRelativeTime(dev.last_seen)})
            </Text>
          </View>
        </View>

        {/* Status Sensor */}
        <View style={styles.card}>
          <Text style={[styles.cardTitle, { marginBottom: 10 }]}>Status Sensor</Text>
          <View style={styles.specRow}>
            <Text style={styles.specKey}>TCS3200 (Warna)</Text>
            <StatusBadge
              label={online ? dev.sensors.tcs3200 : 'Tidak Diketahui'}
              variant={online ? 'success' : 'neutral'}
            />
          </View>
          <View style={styles.specRow}>
            <Text style={styles.specKey}>Sensor Infrared</Text>
            <StatusBadge
              label={online ? dev.sensors.ir_sensor : 'Tidak Diketahui'}
              variant={online ? 'success' : 'neutral'}
            />
          </View>
          <View style={[styles.specRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
            <Text style={styles.specKey}>LCD 16x2 I2C</Text>
            <StatusBadge
              label={online ? dev.sensors.lcd_16x2 : 'Tidak Diketahui'}
              variant={online ? 'info' : 'neutral'}
            />
          </View>
        </View>

        {/* Device Logs */}
        <View style={styles.card}>
          <Text style={[styles.cardTitle, { marginBottom: 10 }]}>Log Aktivitas (device_logs DEMO)</Text>
          {state.device_logs.map((log) => (
            <View key={log.id} style={styles.logItem}>
              <View style={styles.logTop}>
                <StatusBadge
                  label={log.event_type}
                  variant={
                    log.event_type === 'TX_ACCEPTED'
                      ? 'success'
                      : log.event_type === 'DETECTION_UNKNOWN' || log.event_type === 'OFFLINE_SIM'
                        ? 'danger'
                        : log.event_type === 'BALANCE_RESET'
                          ? 'warning'
                          : 'info'
                  }
                />
                <Text style={styles.logTime}>{formatTimeID(log.created_at)}</Text>
              </View>
              <Text style={styles.logMsg}>{log.message}</Text>
            </View>
          ))}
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
  actionRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.blue600,
    paddingVertical: 11,
    borderRadius: 11,
  },
  primaryBtnText: { color: COLORS.white, fontSize: 13, fontWeight: '700' },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingVertical: 11,
    borderRadius: 11,
  },
  secondaryBtnText: { color: COLORS.navy900, fontSize: 13, fontWeight: '700' },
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
    marginBottom: 10,
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.navy900 },
  monoSub: { fontFamily: MONO_FONT, fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 10,
  },
  specKey: { fontSize: 13, color: COLORS.textMuted },
  specVal: { fontSize: 13, fontWeight: '600', color: COLORS.navy900, textAlign: 'right', flex: 1 },
  specValMono: { fontFamily: MONO_FONT, fontSize: 12, fontWeight: '700', color: COLORS.navy900 },
  logItem: {
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 6,
  },
  logTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  logTime: { fontFamily: MONO_FONT, fontSize: 11, color: COLORS.textMuted },
  logMsg: { fontSize: 13, color: COLORS.textPrimary },
});
