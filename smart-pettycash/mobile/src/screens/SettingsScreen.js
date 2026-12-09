import React, { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  formatRupiah,
  getCurrentBalance,
  useDemoStore,
} from '../data/demoStore';
import { CARD_SHADOW, COLORS, MONO_FONT } from '../theme/colors';
import { DemoBanner } from '../components/DemoBanner';
import { StatusBadge } from '../components/StatusBadge';

export default function SettingsScreen() {
  const { state, updateSettings, resetBalance, restoreDemoData } = useDemoStore();
  const currentBalance = getCurrentBalance(state.transactions);

  const [deviceName, setDeviceName] = useState(state.device.device_name);
  const [targetSavings, setTargetSavings] = useState(String(state.settings.target_savings));
  const [maxBalance, setMaxBalance] = useState(String(state.settings.max_balance));
  const [resetModalVisible, setResetModalVisible] = useState(false);

  useEffect(() => {
    setDeviceName(state.device.device_name);
    setTargetSavings(String(state.settings.target_savings));
    setMaxBalance(String(state.settings.max_balance));
  }, [state.device.device_name, state.settings.target_savings, state.settings.max_balance]);

  const handleSave = () => {
    const targetNum = Number(targetSavings);
    const maxNum = Number(maxBalance);

    if (!deviceName.trim()) {
      Alert.alert('Validasi Gagal', 'Nama perangkat tidak boleh kosong.');
      return;
    }
    if (!Number.isFinite(targetNum) || targetNum < 1000) {
      Alert.alert('Validasi Gagal', 'Target tabungan minimal Rp1.000.');
      return;
    }
    if (!Number.isFinite(maxNum) || maxNum < targetNum) {
      Alert.alert('Validasi Gagal', 'Batas maksimum saldo harus lebih besar atau sama dengan target tabungan.');
      return;
    }

    updateSettings({
      device_name: deviceName,
      target_savings: targetNum,
      max_balance: maxNum,
    });
    Alert.alert('Berhasil', 'Pengaturan berhasil disimpan (Mode DEMO).');
  };

  const handleConfirmReset = () => {
    setResetModalVisible(false);
    const changed = resetBalance();
    if (changed) {
      Alert.alert(
        'Saldo Direset',
        'Saldo celengan menjadi Rp0. Seluruh riwayat transaksi tetap tersimpan.'
      );
    }
  };

  const handleRestoreDemo = () => {
    restoreDemoData();
    Alert.alert('Dipulihkan', 'Data sample DEMO telah dikembalikan ke kondisi awal.');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.headerTitle}>Pengaturan Sistem</Text>
        <Text style={styles.headerSub}>Konfigurasi perangkat, target tabungan, dan reset saldo</Text>

        <View style={{ marginTop: 12 }}>
          <DemoBanner message="Perubahan disimpan di AsyncStorage perangkat (Mode DEMO)." />
        </View>

        {/* Form Pengaturan */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Perangkat &amp; Target Tabungan</Text>

          <Text style={styles.label}>Device ID</Text>
          <TextInput style={[styles.input, styles.inputDisabled]} value={state.device.device_id} editable={false} />

          <Text style={styles.label}>Nama Perangkat</Text>
          <TextInput
            style={styles.input}
            value={deviceName}
            onChangeText={setDeviceName}
            maxLength={50}
          />

          <Text style={styles.label}>Target Tabungan (Rp)</Text>
          <TextInput
            style={[styles.input, styles.monoInput]}
            value={targetSavings}
            onChangeText={setTargetSavings}
            keyboardType="numeric"
          />

          <Text style={styles.label}>Batas Maksimum Saldo (Rp)</Text>
          <TextInput
            style={[styles.input, styles.monoInput]}
            value={maxBalance}
            onChangeText={setMaxBalance}
            keyboardType="numeric"
          />

          <TouchableOpacity style={styles.primaryBtn} onPress={handleSave}>
            <Ionicons name="save-outline" size={17} color={COLORS.white} />
            <Text style={styles.primaryBtnText}>Simpan Pengaturan</Text>
          </TouchableOpacity>
        </View>

        {/* Reset Saldo */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Reset Saldo Celengan</Text>
          <View style={styles.infoBox}>
            <Ionicons name="information-circle-outline" size={18} color={COLORS.navy900} />
            <Text style={styles.infoText}>
              Saldo aktif: <Text style={{ fontFamily: MONO_FONT, fontWeight: '800' }}>{formatRupiah(currentBalance)}</Text>.
              Reset saldo tidak menghapus riwayat transaksi, melainkan mencatat entri penyesuaian bertipe reset.
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.dangerBtn, currentBalance === 0 && styles.btnDisabled]}
            disabled={currentBalance === 0}
            onPress={() => setResetModalVisible(true)}
          >
            <Ionicons name="trash-outline" size={16} color={COLORS.white} />
            <Text style={styles.primaryBtnText}>Reset Saldo ke Rp0</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryBtn} onPress={handleRestoreDemo}>
            <Ionicons name="refresh-outline" size={16} color={COLORS.navy900} />
            <Text style={styles.secondaryBtnText}>Pulihkan Data Sample DEMO</Text>
          </TouchableOpacity>
        </View>

        {/* Info Aplikasi */}
        <View style={styles.card}>
          <Text style={[styles.cardTitle, { marginBottom: 10 }]}>Informasi Aplikasi</Text>
          <View style={styles.specRow}>
            <Text style={styles.specKey}>Aplikasi</Text>
            <Text style={styles.specVal}>Smart-PettyCash Mobile (Expo)</Text>
          </View>
          <View style={styles.specRow}>
            <Text style={styles.specKey}>Mata Kuliah</Text>
            <Text style={styles.specVal}>Piranti Cerdas</Text>
          </View>
          <View style={styles.specRow}>
            <Text style={styles.specKey}>Hardware Target</Text>
            <Text style={styles.specVal}>ESP32 + TCS3200 + IR + LCD 16x2</Text>
          </View>
          <View style={[styles.specRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
            <Text style={styles.specKey}>Status Backend</Text>
            <StatusBadge label="Tahap 2: Mode DEMO" variant="warning" />
          </View>
        </View>
      </ScrollView>

      {/* Modal Konfirmasi Reset Saldo */}
      <Modal
        visible={resetModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setResetModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Konfirmasi Reset Saldo</Text>
            <Text style={styles.modalDesc}>
              Anda yakin ingin mereset saldo aktif dari {formatRupiah(currentBalance)} menjadi Rp0?
              Riwayat transaksi sebelumnya tetap tersimpan.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.secondaryBtn, { flex: 1, marginTop: 0 }]}
                onPress={() => setResetModalVisible(false)}
              >
                <Text style={styles.secondaryBtnText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.dangerBtn, { flex: 1, marginTop: 0 }]}
                onPress={handleConfirmReset}
              >
                <Text style={styles.primaryBtnText}>Ya, Reset</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bgPage },
  container: { padding: 16, paddingBottom: 28 },
  headerTitle: { fontSize: 21, fontWeight: '800', color: COLORS.navy900 },
  headerSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 14,
    ...CARD_SHADOW,
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.navy900, marginBottom: 6 },
  label: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary, marginTop: 10, marginBottom: 5 },
  input: {
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  monoInput: { fontFamily: MONO_FONT },
  inputDisabled: {
    backgroundColor: COLORS.bgSubtle,
    color: COLORS.textMuted,
    fontFamily: MONO_FONT,
  },
  primaryBtn: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: COLORS.blue600,
    paddingVertical: 12,
    borderRadius: 11,
  },
  primaryBtnText: { color: COLORS.white, fontSize: 14, fontWeight: '700' },
  dangerBtn: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: COLORS.danger600,
    paddingVertical: 12,
    borderRadius: 11,
  },
  btnDisabled: { opacity: 0.45 },
  secondaryBtn: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingVertical: 11,
    borderRadius: 11,
  },
  secondaryBtnText: { color: COLORS.navy900, fontSize: 13, fontWeight: '700' },
  infoBox: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: COLORS.sky50,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    borderRadius: 10,
    padding: 12,
    marginTop: 6,
  },
  infoText: { flex: 1, fontSize: 12, color: COLORS.navy900, lineHeight: 18 },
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(6,19,37,0.58)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: { backgroundColor: COLORS.white, borderRadius: 16, padding: 20 },
  modalTitle: { fontSize: 17, fontWeight: '800', color: COLORS.navy900 },
  modalDesc: { fontSize: 13, color: COLORS.textSecondary, marginTop: 8, marginBottom: 18, lineHeight: 19 },
  modalActions: { flexDirection: 'row', gap: 10 },
});
