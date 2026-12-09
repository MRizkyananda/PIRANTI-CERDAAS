import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'smart_pettycash_mobile_demo_v1';
export const OFFLINE_THRESHOLD_MS = 60 * 1000;
export const VALID_DENOMINATIONS = [2000, 5000, 10000, 20000, 50000, 100000];

function buildInitialDemoState() {
  const now = Date.now();
  const minsAgo = (m) => new Date(now - m * 60 * 1000).toISOString();
  const daysAgoAt = (d, hour, min) => {
    const dt = new Date(now - d * 24 * 60 * 60 * 1000);
    dt.setHours(hour, min, 0, 0);
    return dt.toISOString();
  };

  const rawEvents = [
    { id: 'SPC-TX-1001', event_id: 'evt-demo-1001', type: 'deposit', amount: 20000, status: 'valid', at: daysAgoAt(26, 9, 15) },
    { id: 'SPC-TX-1002', event_id: 'evt-demo-1002', type: 'deposit', amount: 10000, status: 'valid', at: daysAgoAt(24, 14, 30) },
    { id: 'SPC-TX-1003', event_id: 'evt-demo-1003', type: 'deposit', amount: 50000, status: 'valid', at: daysAgoAt(21, 18, 5) },
    { id: 'SPC-TX-1004', event_id: 'evt-demo-1004', type: 'deposit', amount: 5000, status: 'valid', at: daysAgoAt(18, 10, 42) },
    { id: 'SPC-TX-1005', event_id: 'evt-demo-1005', type: 'deposit', amount: 2000, status: 'valid', at: daysAgoAt(15, 16, 12) },
    { id: 'SPC-TX-1006', event_id: 'evt-demo-1006', type: 'deposit', amount: 100000, status: 'valid', at: daysAgoAt(12, 11, 20) },
    { id: 'SPC-TX-1007', event_id: 'evt-demo-1007', type: 'deposit', amount: 0, status: 'unknown', at: daysAgoAt(11, 13, 48) },
    { id: 'SPC-TX-1008', event_id: 'evt-demo-1008', type: 'deposit', amount: 10000, status: 'valid', at: daysAgoAt(9, 8, 50) },
    { id: 'SPC-TX-1009', event_id: 'evt-demo-1009', type: 'deposit', amount: 20000, status: 'valid', at: daysAgoAt(6, 17, 15) },
    { id: 'SPC-TX-1010', event_id: 'evt-demo-1010', type: 'deposit', amount: 5000, status: 'valid', at: daysAgoAt(4, 12, 5) },
    { id: 'SPC-TX-1011', event_id: 'evt-demo-1011', type: 'deposit', amount: 50000, status: 'valid', at: daysAgoAt(2, 19, 25) },
    { id: 'SPC-TX-1012', event_id: 'evt-demo-1012', type: 'deposit', amount: 10000, status: 'valid', at: daysAgoAt(1, 15, 10) },
    { id: 'SPC-TX-1013', event_id: 'evt-demo-1013', type: 'deposit', amount: 5000, status: 'valid', at: minsAgo(140) },
    { id: 'SPC-TX-1014', event_id: 'evt-demo-1014', type: 'deposit', amount: 20000, status: 'valid', at: minsAgo(48) },
    { id: 'SPC-TX-1015', event_id: 'evt-demo-1015', type: 'deposit', amount: 2000, status: 'valid', at: minsAgo(12) },
  ];

  let runningBalance = 0;
  const transactions = rawEvents.map((ev) => {
    if (ev.status === 'valid' && ev.type === 'deposit') {
      runningBalance += ev.amount;
    }
    return {
      id: ev.id,
      event_id: ev.event_id,
      device_id: 'SPC-001',
      transaction_type: ev.type,
      amount: ev.amount,
      balance_after: runningBalance,
      detection_status: ev.status,
      created_at: ev.at,
    };
  });

  return {
    isDemo: true,
    device: {
      id: 'dev-demo-001',
      device_id: 'SPC-001',
      device_name: 'Celengan Meja Kerja #1',
      wifi_ssid: 'Lab-IoT-WiFi (DEMO)',
      wifi_rssi: -58,
      firmware_version: 'v0.2.0-demo',
      last_seen: new Date(now - 15 * 1000).toISOString(),
      sensors: {
        tcs3200: 'Ready (Calibrated DEMO)',
        ir_sensor: 'Standby (Clear)',
        lcd_16x2: 'I2C 0x27 OK',
      },
    },
    settings: {
      target_savings: 500000,
      max_balance: 1000000,
    },
    transactions,
    device_logs: [
      {
        id: 'LOG-01',
        device_id: 'SPC-001',
        event_type: 'HEARTBEAT',
        message: 'Heartbeat diterima (RSSI -58 dBm, seluruh sensor normal)',
        created_at: new Date(now - 15 * 1000).toISOString(),
      },
      {
        id: 'LOG-02',
        device_id: 'SPC-001',
        event_type: 'TX_ACCEPTED',
        message: 'Nominal Rp2.000 tervalidasi dan saldo diperbarui',
        created_at: minsAgo(12),
      },
      {
        id: 'LOG-03',
        device_id: 'SPC-001',
        event_type: 'TX_ACCEPTED',
        message: 'Nominal Rp20.000 tervalidasi dan saldo diperbarui',
        created_at: minsAgo(48),
      },
      {
        id: 'LOG-04',
        device_id: 'SPC-001',
        event_type: 'DETECTION_UNKNOWN',
        message: 'Pembacaan TCS3200 tidak meyakinkan, ditolak sebagai UNKNOWN',
        created_at: daysAgoAt(11, 13, 48),
      },
    ],
  };
}

export function formatRupiah(value) {
  const num = Number(value) || 0;
  const prefix = num < 0 ? '-Rp' : 'Rp';
  return prefix + Math.abs(num).toLocaleString('id-ID');
}

export function formatCompactRupiah(value) {
  const num = Number(value) || 0;
  if (num >= 1000000) return `${(num / 1000000).toFixed(1).replace('.0', '')}jt`;
  if (num >= 1000) return `${Math.round(num / 1000)}rb`;
  return String(num);
}

export function toLocalDateKey(dateInput) {
  const dt = dateInput instanceof Date ? dateInput : new Date(dateInput);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDateID(iso) {
  return new Date(iso).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTimeID(iso) {
  return new Date(iso).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatRelativeTime(iso) {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return `${diffSec} dtk lalu`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} mnt lalu`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} jam lalu`;
  return `${Math.floor(diffHour / 24)} hari lalu`;
}

export function isDeviceOnline(device) {
  if (!device || !device.last_seen) return false;
  return Date.now() - new Date(device.last_seen).getTime() <= OFFLINE_THRESHOLD_MS;
}

export function getSortedTransactions(transactions, order = 'desc') {
  return [...transactions].sort((a, b) => {
    const diff = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    return order === 'desc' ? -diff : diff;
  });
}

export function getCurrentBalance(transactions) {
  const sorted = getSortedTransactions(transactions, 'desc');
  return sorted.length ? sorted[0].balance_after : 0;
}

const DemoContext = createContext(null);

export function DemoProvider({ children }) {
  const [state, setState] = useState(() => buildInitialDemoState());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (active && raw) {
          setState(JSON.parse(raw));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setHydrated(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const persist = (updater) => {
    setState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  };

  const simulateTransaction = (amount) => {
    const isValid = VALID_DENOMINATIONS.includes(amount);
    const nowIso = new Date().toISOString();
    let createdTx = null;

    persist((prev) => {
      const currentBalance = getCurrentBalance(prev.transactions);
      const nextNum = 1001 + prev.transactions.length;
      const newBalance = isValid ? currentBalance + amount : currentBalance;

      createdTx = {
        id: `SPC-TX-${nextNum}`,
        event_id: `evt-demo-${Date.now()}`,
        device_id: prev.device.device_id,
        transaction_type: 'deposit',
        amount: isValid ? amount : 0,
        balance_after: newBalance,
        detection_status: isValid ? 'valid' : 'unknown',
        created_at: nowIso,
      };

      const logEntry = {
        id: `LOG-${Date.now().toString().slice(-4)}`,
        device_id: prev.device.device_id,
        event_type: isValid ? 'TX_ACCEPTED' : 'DETECTION_UNKNOWN',
        message: isValid
          ? `Simulasi uang masuk ${formatRupiah(amount)} berhasil disimpan`
          : 'Simulasi deteksi UNKNOWN: saldo tidak ditambahkan',
        created_at: nowIso,
      };

      return {
        ...prev,
        device: { ...prev.device, last_seen: nowIso },
        transactions: [...prev.transactions, createdTx],
        device_logs: [logEntry, ...prev.device_logs].slice(0, 25),
      };
    });

    return { isValid, amount };
  };

  const sendHeartbeat = () => {
    const nowIso = new Date().toISOString();
    persist((prev) => ({
      ...prev,
      device: { ...prev.device, last_seen: nowIso },
      device_logs: [
        {
          id: `LOG-${Date.now().toString().slice(-4)}`,
          device_id: prev.device.device_id,
          event_type: 'HEARTBEAT',
          message: `Heartbeat manual DEMO diterima (RSSI ${prev.device.wifi_rssi} dBm)`,
          created_at: nowIso,
        },
        ...prev.device_logs,
      ].slice(0, 25),
    }));
  };

  const toggleOfflineSimulation = () => {
    const nowIso = new Date().toISOString();
    persist((prev) => {
      const currentlyOnline = isDeviceOnline(prev.device);
      const nextLastSeen = currentlyOnline
        ? new Date(Date.now() - 125 * 1000).toISOString()
        : nowIso;
      return {
        ...prev,
        device: { ...prev.device, last_seen: nextLastSeen },
        device_logs: [
          {
            id: `LOG-${Date.now().toString().slice(-4)}`,
            device_id: prev.device.device_id,
            event_type: currentlyOnline ? 'OFFLINE_SIM' : 'HEARTBEAT',
            message: currentlyOnline
              ? 'Simulasi perangkat offline (> 60 detik tanpa heartbeat)'
              : 'Perangkat kembali online (Simulasi DEMO)',
            created_at: nowIso,
          },
          ...prev.device_logs,
        ].slice(0, 25),
      };
    });
  };

  const updateSettings = ({ device_name, target_savings, max_balance }) => {
    persist((prev) => ({
      ...prev,
      device: {
        ...prev.device,
        device_name: device_name.trim(),
      },
      settings: {
        target_savings: Number(target_savings),
        max_balance: Number(max_balance),
      },
    }));
  };

  const resetBalance = () => {
    let changed = false;
    const nowIso = new Date().toISOString();

    persist((prev) => {
      const currentBalance = getCurrentBalance(prev.transactions);
      if (currentBalance === 0) return prev;
      changed = true;
      const nextNum = 1001 + prev.transactions.length;

      const resetTx = {
        id: `SPC-TX-${nextNum}`,
        event_id: `evt-reset-${Date.now()}`,
        device_id: prev.device.device_id,
        transaction_type: 'reset',
        amount: -currentBalance,
        balance_after: 0,
        detection_status: 'valid',
        created_at: nowIso,
      };

      const logEntry = {
        id: `LOG-${Date.now().toString().slice(-4)}`,
        device_id: prev.device.device_id,
        event_type: 'BALANCE_RESET',
        message: `Saldo direset dari ${formatRupiah(currentBalance)} ke Rp0 (riwayat tetap utuh)`,
        created_at: nowIso,
      };

      return {
        ...prev,
        transactions: [...prev.transactions, resetTx],
        device_logs: [logEntry, ...prev.device_logs].slice(0, 25),
      };
    });

    return changed;
  };

  const restoreDemoData = () => {
    const fresh = buildInitialDemoState();
    persist(fresh);
  };

  return (
    <DemoContext.Provider
      value={{
        state,
        hydrated,
        simulateTransaction,
        sendHeartbeat,
        toggleOfflineSimulation,
        updateSettings,
        resetBalance,
        restoreDemoData,
      }}
    >
      {children}
    </DemoContext.Provider>
  );
}

export function useDemoStore() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error('useDemoStore must be used inside DemoProvider');
  return ctx;
}
