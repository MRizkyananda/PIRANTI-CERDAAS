import React, { useMemo, useState } from 'react';
import {
  FlatList,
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
  formatDateID,
  formatRupiah,
  formatTimeID,
  getSortedTransactions,
  toLocalDateKey,
  useDemoStore,
  VALID_DENOMINATIONS,
} from '../data/demoStore';
import { CARD_SHADOW, COLORS, MONO_FONT } from '../theme/colors';
import { DemoBanner } from '../components/DemoBanner';
import { StatusBadge } from '../components/StatusBadge';

const PAGE_SIZE = 8;

const DATE_PRESETS = [
  { id: 'all', label: 'Semua' },
  { id: 'today', label: 'Hari Ini' },
  { id: '7d', label: '7 Hari' },
  { id: '30d', label: '30 Hari' },
];

export default function TransactionsScreen() {
  const { state } = useDemoStore();
  const [query, setQuery] = useState('');
  const [datePreset, setDatePreset] = useState('all');
  const [customDate, setCustomDate] = useState('');
  const [nominalFilter, setNominalFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const sorted = getSortedTransactions(state.transactions, sortOrder);
    const now = Date.now();
    const todayKey = toLocalDateKey(new Date());

    return sorted.filter((tx) => {
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay = `${tx.id} ${tx.event_id} ${tx.transaction_type} ${tx.detection_status} ${tx.amount}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      const txDateKey = toLocalDateKey(tx.created_at);
      if (customDate.trim().length === 10 && txDateKey !== customDate.trim()) {
        return false;
      } else if (datePreset === 'today' && txDateKey !== todayKey) {
        return false;
      } else if (datePreset === '7d' && now - new Date(tx.created_at).getTime() > 7 * 86400000) {
        return false;
      } else if (datePreset === '30d' && now - new Date(tx.created_at).getTime() > 30 * 86400000) {
        return false;
      }

      if (nominalFilter !== 'all' && Number(nominalFilter) !== tx.amount) {
        return false;
      }

      return true;
    });
  }, [state.transactions, query, datePreset, customDate, nominalFilter, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageData = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const resetFilters = () => {
    setQuery('');
    setDatePreset('all');
    setCustomDate('');
    setNominalFilter('all');
    setSortOrder('desc');
    setPage(1);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={pageData}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.container}
        ListHeaderComponent={
          <View>
            <View style={styles.headerRow}>
              <View>
                <Text style={styles.headerTitle}>Riwayat Transaksi</Text>
                <Text style={styles.headerSub}>{filtered.length} transaksi ditemukan</Text>
              </View>
              <TouchableOpacity style={styles.sortBtn} onPress={() => {
                setSortOrder((o) => (o === 'desc' ? 'asc' : 'desc'));
                setPage(1);
              }}>
                <Ionicons name="swap-vertical" size={15} color={COLORS.navy900} />
                <Text style={styles.sortBtnText}>{sortOrder === 'desc' ? 'Terbaru' : 'Terlama'}</Text>
              </TouchableOpacity>
            </View>

            <DemoBanner message="Riwayat transaksi simulasi lokal (Mode DEMO)." />

            {/* Search & Custom Date */}
            <View style={styles.filterCard}>
              <View style={styles.searchBox}>
                <Ionicons name="search" size={16} color={COLORS.textMuted} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Cari ID, nominal, atau status..."
                  placeholderTextColor={COLORS.textMuted}
                  value={query}
                  onChangeText={(txt) => {
                    setQuery(txt);
                    setPage(1);
                  }}
                />
              </View>

              <View style={styles.dateRow}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
                  {DATE_PRESETS.map((p) => (
                    <TouchableOpacity
                      key={p.id}
                      style={[styles.chip, datePreset === p.id && !customDate && styles.chipActive]}
                      onPress={() => {
                        setDatePreset(p.id);
                        setCustomDate('');
                        setPage(1);
                      }}
                    >
                      <Text style={[styles.chipText, datePreset === p.id && !customDate && styles.chipTextActive]}>
                        {p.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <View style={styles.customDateRow}>
                <TextInput
                  style={styles.dateInput}
                  placeholder="Tanggal spesifik (YYYY-MM-DD)"
                  placeholderTextColor={COLORS.textMuted}
                  value={customDate}
                  onChangeText={(txt) => {
                    setCustomDate(txt);
                    setPage(1);
                  }}
                  maxLength={10}
                />
                <TouchableOpacity style={styles.resetFilterBtn} onPress={resetFilters}>
                  <Text style={styles.resetFilterText}>Reset</Text>
                </TouchableOpacity>
              </View>

              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
                {[
                  { val: 'all', label: 'Semua Nominal' },
                  ...VALID_DENOMINATIONS.map((d) => ({ val: String(d), label: formatRupiah(d) })),
                  { val: '0', label: 'Unknown (Rp0)' },
                ].map((opt) => (
                  <TouchableOpacity
                    key={opt.val}
                    style={[styles.chip, nominalFilter === opt.val && styles.chipActive]}
                    onPress={() => {
                      setNominalFilter(opt.val);
                      setPage(1);
                    }}
                  >
                    <Text style={[styles.chipText, nominalFilter === opt.val && styles.chipTextActive]}>
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        }
        renderItem={({ item }) => {
          const isReset = item.transaction_type === 'reset';
          const isUnknown = item.detection_status === 'unknown';
          return (
            <View style={styles.txCard}>
              <View style={styles.txCardTop}>
                <View>
                  <Text style={styles.txId}>{item.id}</Text>
                  <Text style={styles.txDate}>
                    {formatDateID(item.created_at)} · {formatTimeID(item.created_at)}
                  </Text>
                </View>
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
                  {isUnknown ? 'Rp0' : (item.amount > 0 ? '+' : '') + formatRupiah(item.amount)}
                </Text>
              </View>

              <View style={styles.txCardBottom}>
                <View style={styles.badgePair}>
                  <StatusBadge
                    label={isReset ? 'Reset Saldo' : 'Uang Masuk'}
                    variant={isReset ? 'warning' : 'info'}
                  />
                  <StatusBadge
                    label={isUnknown ? 'Unknown' : 'Valid'}
                    variant={isUnknown ? 'danger' : 'success'}
                  />
                </View>
                <Text style={styles.balanceAfter}>Saldo: {formatRupiah(item.balance_after)}</Text>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="document-text-outline" size={32} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>Tidak ada transaksi yang cocok dengan filter.</Text>
          </View>
        }
        ListFooterComponent={
          filtered.length > 0 ? (
            <View style={styles.pagination}>
              <TouchableOpacity
                style={[styles.pageBtn, safePage <= 1 && styles.pageBtnDisabled]}
                disabled={safePage <= 1}
                onPress={() => setPage((p) => Math.max(1, p - 1))}
              >
                <Text style={styles.pageBtnText}>Prev</Text>
              </TouchableOpacity>
              <Text style={styles.pageInfo}>
                Hal {safePage} / {totalPages}
              </Text>
              <TouchableOpacity
                style={[styles.pageBtn, safePage >= totalPages && styles.pageBtnDisabled]}
                disabled={safePage >= totalPages}
                onPress={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                <Text style={styles.pageBtnText}>Next</Text>
              </TouchableOpacity>
            </View>
          ) : null
        }
      />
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
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
  },
  sortBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.navy900 },
  filterCard: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    marginBottom: 14,
    gap: 10,
    ...CARD_SHADOW,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.bgSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 10,
    height: 40,
  },
  searchInput: { flex: 1, fontSize: 13, color: COLORS.textPrimary },
  dateRow: { flexDirection: 'row' },
  customDateRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  dateInput: {
    flex: 1,
    height: 36,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.bgSubtle,
    paddingHorizontal: 10,
    fontSize: 12,
    color: COLORS.textPrimary,
  },
  resetFilterBtn: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 9,
    backgroundColor: COLORS.sky50,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    justifyContent: 'center',
  },
  resetFilterText: { fontSize: 12, fontWeight: '700', color: COLORS.blue600 },
  chipsRow: { gap: 8, paddingVertical: 2 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.bgSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: {
    backgroundColor: COLORS.navy900,
    borderColor: COLORS.navy900,
  },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  chipTextActive: { color: COLORS.white },
  txCard: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 10,
    gap: 10,
    ...CARD_SHADOW,
  },
  txCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  txId: { fontFamily: MONO_FONT, fontSize: 13, fontWeight: '800', color: COLORS.navy900 },
  txDate: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  txAmount: { fontFamily: MONO_FONT, fontSize: 16, fontWeight: '800' },
  txCardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  badgePair: { flexDirection: 'row', gap: 6 },
  balanceAfter: { fontFamily: MONO_FONT, fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  emptyBox: { alignItems: 'center', paddingVertical: 40, gap: 8 },
  emptyText: { fontSize: 13, color: COLORS.textMuted },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  pageBtn: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },
  pageBtnDisabled: { opacity: 0.4 },
  pageBtnText: { fontSize: 13, fontWeight: '700', color: COLORS.navy900 },
  pageInfo: { fontFamily: MONO_FONT, fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
});
