/**
 * Smart-PettyCash — DEMO Data Store (Tahap 2)
 * Seluruh data di file ini adalah data simulasi lokal (localStorage)
 * dan akan digantikan oleh Supabase PostgreSQL + Realtime pada Tahap 3–4.
 */

const STORAGE_KEY = 'smart_pettycash_demo_v1';
const OFFLINE_THRESHOLD_MS = 60 * 1000; // 60 detik sesuai spesifikasi

const VALID_DENOMINATIONS = [2000, 5000, 10000, 20000, 50000, 100000];

function buildInitialDemoState() {
  const now = Date.now();
  const minsAgo = (m) => new Date(now - m * 60 * 1000).toISOString();
  const daysAgoAt = (d, hour, min) => {
    const dt = new Date(now - d * 24 * 60 * 60 * 1000);
    dt.setHours(hour, min, 0, 0);
    return dt.toISOString();
  };

  // Urutan kronologis dari terlama ke terbaru untuk menghitung balance_after konsisten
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
    { id: 'SPC-TX-1015', event_id: 'evt-demo-1015', type: 'deposit', amount: 2000, status: 'valid', at: minsAgo(12) }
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
      created_at: ev.at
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
        lcd_16x2: 'I2C 0x27 OK'
      }
    },
    settings: {
      target_savings: 500000,
      max_balance: 1000000
    },
    transactions,
    device_logs: [
      {
        id: 'LOG-01',
        device_id: 'SPC-001',
        event_type: 'HEARTBEAT',
        message: 'Heartbeat diterima (RSSI -58 dBm, seluruh sensor normal)',
        created_at: new Date(now - 15 * 1000).toISOString()
      },
      {
        id: 'LOG-02',
        device_id: 'SPC-001',
        event_type: 'TX_ACCEPTED',
        message: 'Nominal Rp2.000 tervalidasi dan saldo diperbarui',
        created_at: minsAgo(12)
      },
      {
        id: 'LOG-03',
        device_id: 'SPC-001',
        event_type: 'TX_ACCEPTED',
        message: 'Nominal Rp20.000 tervalidasi dan saldo diperbarui',
        created_at: minsAgo(48)
      },
      {
        id: 'LOG-04',
        device_id: 'SPC-001',
        event_type: 'DETECTION_UNKNOWN',
        message: 'Pembacaan TCS3200 tidak meyakinkan, ditolak sebagai UNKNOWN',
        created_at: daysAgoAt(11, 13, 48)
      }
    ]
  };
}

export function loadDemoState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = buildInitialDemoState();
      saveDemoState(initial);
      return initial;
    }
    return JSON.parse(raw);
  } catch {
    return buildInitialDemoState();
  }
}

export function saveDemoState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetAllDemoSampleData() {
  const initial = buildInitialDemoState();
  saveDemoState(initial);
  return initial;
}

export function getSortedTransactions(state, order = 'desc') {
  return [...state.transactions].sort((a, b) => {
    const diff = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    return order === 'desc' ? -diff : diff;
  });
}

export function getCurrentBalance(state) {
  const sorted = getSortedTransactions(state, 'desc');
  return sorted.length ? sorted[0].balance_after : 0;
}

export function getTodayIncome(state) {
  const todayStr = toLocalDateInput(new Date());
  return state.transactions
    .filter(
      (tx) =>
        tx.transaction_type === 'deposit' &&
        tx.detection_status === 'valid' &&
        toLocalDateInput(new Date(tx.created_at)) === todayStr
    )
    .reduce((sum, tx) => sum + tx.amount, 0);
}

export function isDeviceOnline(device) {
  if (!device || !device.last_seen) return false;
  const elapsed = Date.now() - new Date(device.last_seen).getTime();
  return elapsed <= OFFLINE_THRESHOLD_MS;
}

export function touchDemoHeartbeat() {
  const state = loadDemoState();
  const nowIso = new Date().toISOString();
  state.device.last_seen = nowIso;
  state.device_logs.unshift({
    id: `LOG-${Date.now().toString().slice(-4)}`,
    device_id: state.device.device_id,
    event_type: 'HEARTBEAT',
    message: `Heartbeat manual DEMO diterima (RSSI ${state.device.wifi_rssi} dBm)`,
    created_at: nowIso
  });
  state.device_logs = state.device_logs.slice(0, 25);
  saveDemoState(state);
  return state;
}

export function toggleDemoOffline() {
  const state = loadDemoState();
  if (isDeviceOnline(state.device)) {
    state.device.last_seen = new Date(Date.now() - 125 * 1000).toISOString();
    state.device_logs.unshift({
      id: `LOG-${Date.now().toString().slice(-4)}`,
      device_id: state.device.device_id,
      event_type: 'OFFLINE_SIM',
      message: 'Simulasi perangkat offline (> 60 detik tanpa heartbeat)',
      created_at: new Date().toISOString()
    });
  } else {
    state.device.last_seen = new Date().toISOString();
    state.device_logs.unshift({
      id: `LOG-${Date.now().toString().slice(-4)}`,
      device_id: state.device.device_id,
      event_type: 'HEARTBEAT',
      message: 'Perangkat kembali online (Simulasi DEMO)',
      created_at: new Date().toISOString()
    });
  }
  state.device_logs = state.device_logs.slice(0, 25);
  saveDemoState(state);
  return state;
}

export function simulateDemoTransaction(amount) {
  const state = loadDemoState();
  const currentBalance = getCurrentBalance(state);
  const nowIso = new Date().toISOString();
  const isValid = VALID_DENOMINATIONS.includes(amount);
  const nextNum = 1001 + state.transactions.length;
  const newBalance = isValid ? currentBalance + amount : currentBalance;

  const newTx = {
    id: `SPC-TX-${nextNum}`,
    event_id: `evt-demo-${Date.now()}`,
    device_id: state.device.device_id,
    transaction_type: 'deposit',
    amount: isValid ? amount : 0,
    balance_after: newBalance,
    detection_status: isValid ? 'valid' : 'unknown',
    created_at: nowIso
  };

  state.transactions.push(newTx);
  state.device.last_seen = nowIso;
  state.device_logs.unshift({
    id: `LOG-${Date.now().toString().slice(-4)}`,
    device_id: state.device.device_id,
    event_type: isValid ? 'TX_ACCEPTED' : 'DETECTION_UNKNOWN',
    message: isValid
      ? `Simulasi uang masuk ${formatRupiah(amount)} berhasil disimpan`
      : 'Simulasi deteksi UNKNOWN: saldo tidak ditambahkan',
    created_at: nowIso
  });
  state.device_logs = state.device_logs.slice(0, 25);
  saveDemoState(state);
  return { state, transaction: newTx };
}

export function resetDemoBalance() {
  const state = loadDemoState();
  const currentBalance = getCurrentBalance(state);
  if (currentBalance === 0) {
    return { state, changed: false };
  }
  const nowIso = new Date().toISOString();
  const nextNum = 1001 + state.transactions.length;

  // Reset saldo TIDAK menghapus riwayat transaksi: mencatat entri adjustment 'reset'
  state.transactions.push({
    id: `SPC-TX-${nextNum}`,
    event_id: `evt-reset-${Date.now()}`,
    device_id: state.device.device_id,
    transaction_type: 'reset',
    amount: -currentBalance,
    balance_after: 0,
    detection_status: 'valid',
    created_at: nowIso
  });

  state.device_logs.unshift({
    id: `LOG-${Date.now().toString().slice(-4)}`,
    device_id: state.device.device_id,
    event_type: 'BALANCE_RESET',
    message: `Saldo direset dari ${formatRupiah(currentBalance)} menjadi Rp0 (riwayat tetap tersimpan)`,
    created_at: nowIso
  });
  state.device_logs = state.device_logs.slice(0, 25);
  saveDemoState(state);
  return { state, changed: true };
}

export function updateDemoSettings({ device_name, target_savings, max_balance }) {
  const state = loadDemoState();
  if (device_name) state.device.device_name = device_name.trim();
  state.settings.target_savings = Number(target_savings);
  state.settings.max_balance = Number(max_balance);
  saveDemoState(state);
  return state;
}

/* Formatters */
export function formatRupiah(value) {
  const num = Number(value) || 0;
  const prefix = num < 0 ? '-Rp' : 'Rp';
  return prefix + Math.abs(num).toLocaleString('id-ID');
}

export function formatDateID(iso) {
  return new Date(iso).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

export function formatTimeID(iso) {
  return new Date(iso).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

export function toLocalDateInput(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatRelativeTime(iso) {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return `${diffSec} detik lalu`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} jam lalu`;
  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay} hari lalu`;
}

export { VALID_DENOMINATIONS, OFFLINE_THRESHOLD_MS };
