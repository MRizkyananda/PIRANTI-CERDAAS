import {
  loadDemoState,
  isDeviceOnline,
  touchDemoHeartbeat,
  toggleDemoOffline,
  formatDateID,
  formatTimeID,
  formatRelativeTime
} from './demo-data.js';
import { initLayout, refreshSidebarDeviceStatus, refreshIcons, showToast } from './layout.js';

function getSignalQuality(rssi) {
  if (rssi >= -60) return 'Sangat Baik';
  if (rssi >= -72) return 'Baik';
  if (rssi >= -82) return 'Lemah';
  return 'Buruk';
}

function renderDevices() {
  const state = loadDemoState();
  const dev = state.device;
  const online = isDeviceOnline(dev);
  const elapsedSec = Math.max(0, Math.floor((Date.now() - new Date(dev.last_seen).getTime()) / 1000));

  document.getElementById('dev-name').textContent = dev.device_name;
  document.getElementById('dev-id').textContent = `Device ID: ${dev.device_id}`;

  const badge = document.getElementById('dev-online-badge');
  badge.className = `badge ${online ? 'badge-success' : 'badge-danger'}`;
  badge.innerHTML = `<span class="status-dot ${online ? 'online' : 'offline'}"></span> ${online ? 'Online' : 'Offline'}`;

  const totalTxFromDevice = state.transactions.filter((t) => t.device_id === dev.device_id).length;

  document.getElementById('dev-core-specs').innerHTML = `
    <div class="spec-row">
      <span class="spec-key">Mikrokontroler</span>
      <span class="spec-val">ESP32 DevKit V1</span>
    </div>
    <div class="spec-row">
      <span class="spec-key">Firmware</span>
      <span class="spec-val mono">${dev.firmware_version}</span>
    </div>
    <div class="spec-row">
      <span class="spec-key">Total Transaksi</span>
      <span class="spec-val mono">${totalTxFromDevice} transaksi</span>
    </div>
  `;

  document.getElementById('dev-network-specs').innerHTML = `
    <div class="spec-row">
      <span class="spec-key">WiFi SSID</span>
      <span class="spec-val">${online ? dev.wifi_ssid : 'Terputus (Timeout)'}</span>
    </div>
    <div class="spec-row">
      <span class="spec-key">Kekuatan Sinyal</span>
      <span class="spec-val mono">${online ? `${dev.wifi_rssi} dBm (${getSignalQuality(dev.wifi_rssi)})` : '-'}</span>
    </div>
    <div class="spec-row">
      <span class="spec-key">Komunikasi Terakhir</span>
      <span class="spec-val">${formatDateID(dev.last_seen)} ${formatTimeID(dev.last_seen)}</span>
    </div>
    <div class="spec-row">
      <span class="spec-key">Selisih Waktu</span>
      <span class="spec-val mono">${elapsedSec} detik lalu (${formatRelativeTime(dev.last_seen)})</span>
    </div>
  `;

  document.getElementById('dev-sensor-specs').innerHTML = `
    <div class="spec-row">
      <span class="spec-key">Sensor Warna TCS3200</span>
      <span class="spec-val"><span class="badge ${online ? 'badge-success' : 'badge-neutral'}">${online ? dev.sensors.tcs3200 : 'Tidak Diketahui'}</span></span>
    </div>
    <div class="spec-row">
      <span class="spec-key">Sensor Infrared</span>
      <span class="spec-val"><span class="badge ${online ? 'badge-success' : 'badge-neutral'}">${online ? dev.sensors.ir_sensor : 'Tidak Diketahui'}</span></span>
    </div>
    <div class="spec-row">
      <span class="spec-key">LCD 16x2 I2C</span>
      <span class="spec-val"><span class="badge ${online ? 'badge-info' : 'badge-neutral'}">${online ? dev.sensors.lcd_16x2 : 'Tidak Diketahui'}</span></span>
    </div>
  `;

  const toggleBtn = document.getElementById('btn-toggle-offline');
  if (toggleBtn) {
    toggleBtn.innerHTML = online
      ? '<i data-lucide="wifi-off"></i><span>Uji Mode Offline</span>'
      : '<i data-lucide="wifi"></i><span>Kembalikan Online</span>';
  }

  const tbody = document.getElementById('device-logs-tbody');
  if (!state.device_logs.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="empty-state">Belum ada log perangkat.</td></tr>';
  } else {
    tbody.innerHTML = state.device_logs
      .map((log) => {
        const eventClass =
          log.event_type === 'TX_ACCEPTED'
            ? 'badge-success'
            : log.event_type === 'DETECTION_UNKNOWN' || log.event_type === 'OFFLINE_SIM'
              ? 'badge-danger'
              : log.event_type === 'BALANCE_RESET'
                ? 'badge-warning'
                : 'badge-info';

        return `
        <tr>
          <td class="mono">${log.id}</td>
          <td class="mono">${formatDateID(log.created_at)} ${formatTimeID(log.created_at)}</td>
          <td class="mono">${log.device_id}</td>
          <td><span class="badge ${eventClass}">${log.event_type}</span></td>
          <td>${log.message}</td>
        </tr>
      `;
      })
      .join('');
  }

  refreshSidebarDeviceStatus();
  refreshIcons();
}

document.addEventListener('DOMContentLoaded', () => {
  initLayout('devices');
  renderDevices();

  document.getElementById('btn-sim-heartbeat').addEventListener('click', () => {
    touchDemoHeartbeat();
    renderDevices();
    showToast('Heartbeat DEMO dikirim. Status perangkat Online.', 'success');
  });

  document.getElementById('btn-toggle-offline').addEventListener('click', () => {
    const nextState = toggleDemoOffline();
    renderDevices();
    if (isDeviceOnline(nextState.device)) {
      showToast('Simulasi perangkat kembali Online.', 'success');
    } else {
      showToast('Simulasi perangkat Offline (> 60 detik tanpa heartbeat).', 'danger');
    }
  });

  // Perbarui penghitung waktu setiap 1 detik agar aturan 60 detik terlihat live
  setInterval(renderDevices, 1000);
});
