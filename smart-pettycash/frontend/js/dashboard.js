import {
  loadDemoState,
  getSortedTransactions,
  getCurrentBalance,
  getTodayIncome,
  isDeviceOnline,
  simulateDemoTransaction,
  formatRupiah,
  formatDateID,
  formatTimeID,
  formatRelativeTime,
  toLocalDateInput
} from './demo-data.js';
import { initLayout, refreshSidebarDeviceStatus, refreshIcons, showToast } from './layout.js';

let incomeChart = null;

function renderDashboard() {
  const state = loadDemoState();
  const sorted = getSortedTransactions(state, 'desc');
  const balance = getCurrentBalance(state);
  const todayIncome = getTodayIncome(state);
  const target = state.settings.target_savings || 1;
  const maxBal = state.settings.max_balance || 1;

  // Balance & Target Progress
  document.getElementById('total-balance-value').textContent = formatRupiah(balance);
  const pct = Math.min(100, Math.round((balance / target) * 100));
  document.getElementById('target-progress-label').textContent = `Target Tabungan: ${formatRupiah(target)}`;
  document.getElementById('target-progress-pct').textContent = `${pct}%`;
  const bar = document.getElementById('target-progress-bar');
  bar.style.width = `${pct}%`;

  const limitBadge = document.getElementById('balance-limit-badge');
  if (balance >= maxBal) {
    limitBadge.className = 'badge badge-danger';
    limitBadge.textContent = 'Melebihi Batas Saldo';
    bar.classList.add('warning');
  } else if (balance >= maxBal * 0.85) {
    limitBadge.className = 'badge badge-warning';
    limitBadge.textContent = 'Mendekati Batas';
    bar.classList.add('warning');
  } else {
    limitBadge.className = 'badge badge-info';
    limitBadge.textContent = `Batas: ${formatRupiah(maxBal)}`;
    bar.classList.remove('warning');
  }

  // Today Income & Transaction Count
  document.getElementById('today-income-value').textContent = formatRupiah(todayIncome);
  const todayStr = toLocalDateInput(new Date());
  const todayValidCount = state.transactions.filter(
    (t) =>
      t.transaction_type === 'deposit' &&
      t.detection_status === 'valid' &&
      toLocalDateInput(new Date(t.created_at)) === todayStr
  ).length;
  document.getElementById('today-income-note').textContent = `${todayValidCount} transaksi valid hari ini`;

  const validCount = state.transactions.filter((t) => t.detection_status === 'valid').length;
  const unknownCount = state.transactions.filter((t) => t.detection_status === 'unknown').length;
  document.getElementById('total-tx-count').textContent = String(state.transactions.length);
  document.getElementById('tx-validity-summary').textContent = `${validCount} valid · ${unknownCount} unknown`;

  // Last Updated Chip
  const latestUpdate = sorted.length ? sorted[0].created_at : state.device.last_seen;
  const syncChip = document.getElementById('last-updated-chip');
  syncChip.innerHTML = `
    <i data-lucide="clock"></i>
    <span>Pembaruan: ${formatTimeID(latestUpdate)} (${formatRelativeTime(latestUpdate)})</span>
  `;

  // Device Status Card
  const online = isDeviceOnline(state.device);
  const devBadge = document.getElementById('device-status-badge');
  devBadge.className = `badge ${online ? 'badge-success' : 'badge-danger'}`;
  devBadge.innerHTML = `<span class="status-dot ${online ? 'online' : 'offline'}"></span> ${online ? 'Online' : 'Offline'}`;

  const devSpecs = document.getElementById('device-summary-list');
  devSpecs.innerHTML = `
    <div class="spec-row">
      <span class="spec-key">Nama Perangkat</span>
      <span class="spec-val">${state.device.device_name}</span>
    </div>
    <div class="spec-row">
      <span class="spec-key">Device ID</span>
      <span class="spec-val mono">${state.device.device_id}</span>
    </div>
    <div class="spec-row">
      <span class="spec-key">Koneksi WiFi</span>
      <span class="spec-val">${state.device.wifi_ssid} (${state.device.wifi_rssi} dBm)</span>
    </div>
    <div class="spec-row">
      <span class="spec-key">Komunikasi Terakhir</span>
      <span class="spec-val">${formatRelativeTime(state.device.last_seen)}</span>
    </div>
    <div class="spec-row">
      <span class="spec-key">Sensor TCS3200 &amp; IR</span>
      <span class="spec-val"><span class="badge badge-success">Normal (DEMO)</span></span>
    </div>
  `;

  // Recent Transactions (5 latest)
  const recentEl = document.getElementById('recent-transactions-list');
  const recent = sorted.slice(0, 5);
  if (!recent.length) {
    recentEl.innerHTML = '<div class="empty-state">Belum ada transaksi tercatat.</div>';
  } else {
    recentEl.innerHTML = recent
      .map((tx) => {
        const isReset = tx.transaction_type === 'reset';
        const isUnknown = tx.detection_status === 'unknown';
        const iconClass = isReset ? 'reset' : isUnknown ? 'unknown' : 'valid';
        const iconName = isReset ? 'rotate-ccw' : isUnknown ? 'alert-triangle' : 'arrow-down-left';
        const title = isReset
          ? 'Reset Saldo Celengan'
          : isUnknown
            ? 'Deteksi Gagal (UNKNOWN)'
            : 'Uang Masuk Terdeteksi';
        const amountColor = isReset
          ? 'color: var(--warning-600);'
          : isUnknown
            ? 'color: var(--danger-600);'
            : 'color: var(--success-600);';

        return `
        <div class="tx-mini-item">
          <div class="tx-mini-left">
            <div class="tx-mini-icon ${iconClass}">
              <i data-lucide="${iconName}"></i>
            </div>
            <div>
              <div class="tx-mini-title">${title}</div>
              <div class="tx-mini-sub mono">${tx.id} · ${formatDateID(tx.created_at)} ${formatTimeID(tx.created_at)}</div>
            </div>
          </div>
          <div>
            <div class="tx-mini-amount" style="${amountColor}">
              ${isUnknown ? 'Rp0' : (tx.amount > 0 ? '+' : '') + formatRupiah(tx.amount)}
            </div>
            <div class="tx-mini-sub" style="text-align: right;">Saldo: ${formatRupiah(tx.balance_after)}</div>
          </div>
        </div>
      `;
      })
      .join('');
  }

  renderIncomeChart(state);
  refreshSidebarDeviceStatus();
  refreshIcons();
}

function renderIncomeChart(state) {
  const ctx = document.getElementById('dashboard-income-chart');
  if (!ctx || !window.Chart) return;

  const labels = [];
  const totals = [];

  for (let i = 6; i >= 0; i--) {
    const dt = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    const key = toLocalDateInput(dt);
    labels.push(
      dt.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short'
      })
    );
    const sum = state.transactions
      .filter(
        (tx) =>
          tx.transaction_type === 'deposit' &&
          tx.detection_status === 'valid' &&
          toLocalDateInput(new Date(tx.created_at)) === key
      )
      .reduce((acc, tx) => acc + tx.amount, 0);
    totals.push(sum);
  }

  if (incomeChart) incomeChart.destroy();
  incomeChart = new window.Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Pemasukan Harian (Rp)',
          data: totals,
          backgroundColor: 'rgba(37, 99, 235, 0.85)',
          hoverBackgroundColor: '#0ea5e9',
          borderRadius: 8,
          maxBarThickness: 42
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (item) => ` ${formatRupiah(item.raw)}`
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: '#f1f5f9' },
          ticks: {
            callback: (val) => `Rp${Number(val).toLocaleString('id-ID')}`
          }
        },
        x: {
          grid: { display: false }
        }
      }
    }
  });
}

function setupSimulationModal() {
  const modal = document.getElementById('sim-modal');
  const openBtn = document.getElementById('btn-open-sim-modal');
  const closeBtn = document.getElementById('btn-close-sim-modal');
  const cancelBtn = document.getElementById('btn-cancel-sim');
  const confirmBtn = document.getElementById('btn-confirm-sim');
  const select = document.getElementById('sim-amount-select');

  const closeModal = () => modal.classList.remove('open');
  openBtn?.addEventListener('click', () => modal.classList.add('open'));
  closeBtn?.addEventListener('click', closeModal);
  cancelBtn?.addEventListener('click', closeModal);

  confirmBtn?.addEventListener('click', () => {
    const amount = Number(select.value);
    const { transaction } = simulateDemoTransaction(amount);
    closeModal();
    renderDashboard();
    if (transaction.detection_status === 'valid') {
      showToast(`Simulasi DEMO: Uang masuk ${formatRupiah(transaction.amount)} tercatat.`, 'success');
    } else {
      showToast('Simulasi DEMO: Uang ditandai UNKNOWN. Saldo tidak berubah.', 'danger');
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initLayout('dashboard');
  renderDashboard();
  setupSimulationModal();
  setInterval(renderDashboard, 15000);
});
