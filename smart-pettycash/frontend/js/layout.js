import { loadDemoState, isDeviceOnline, formatRelativeTime } from './demo-data.js';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', href: 'index.html', icon: 'layout-dashboard' },
  { id: 'transactions', label: 'Riwayat Transaksi', shortLabel: 'Riwayat', href: 'transactions.html', icon: 'receipt-text' },
  { id: 'statistics', label: 'Statistik Keuangan', shortLabel: 'Statistik', href: 'statistics.html', icon: 'bar-chart-3' },
  { id: 'devices', label: 'Monitoring Perangkat', shortLabel: 'Perangkat', href: 'devices.html', icon: 'cpu' },
  { id: 'settings', label: 'Pengaturan', shortLabel: 'Atur', href: 'settings.html', icon: 'settings' }
];

export function initLayout(activePageId) {
  const sidebar = document.getElementById('app-sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  const bottomNav = document.getElementById('mobile-bottom-nav');
  const menuBtn = document.getElementById('menu-toggle-btn');

  if (sidebar) {
    const state = loadDemoState();
    const online = isDeviceOnline(state.device);

    sidebar.innerHTML = `
      <div class="brand">
        <div class="brand-icon">
          <i data-lucide="piggy-bank"></i>
        </div>
        <div class="brand-text">
          <h1>Smart-PettyCash</h1>
          <span>IoT Financial Monitor</span>
        </div>
      </div>

      <div class="nav-section-label">Menu Utama</div>
      <ul class="nav-list">
        ${NAV_ITEMS.map(
          (item) => `
          <li>
            <a href="${item.href}" class="nav-link ${item.id === activePageId ? 'active' : ''}">
              <i data-lucide="${item.icon}"></i>
              <span>${item.label}</span>
            </a>
          </li>
        `
        ).join('')}
      </ul>

      <div class="sidebar-footer">
        <div class="sidebar-device-card" id="sidebar-device-widget">
          <div class="sidebar-device-top">
            <span>${state.device.device_id}</span>
            <span class="badge ${online ? 'badge-success' : 'badge-danger'}">
              <span class="status-dot ${online ? 'online' : 'offline'}"></span>
              ${online ? 'Online' : 'Offline'}
            </span>
          </div>
          <div class="sidebar-device-meta">
            Sync: ${formatRelativeTime(state.device.last_seen)}
          </div>
        </div>
      </div>
    `;
  }

  if (bottomNav) {
    bottomNav.innerHTML = NAV_ITEMS.map(
      (item) => `
      <a href="${item.href}" class="mobile-nav-item ${item.id === activePageId ? 'active' : ''}">
        <i data-lucide="${item.icon}"></i>
        <span>${item.shortLabel}</span>
      </a>
    `
    ).join('');
  }

  const toggleSidebar = (forceClose = false) => {
    if (!sidebar || !overlay) return;
    if (forceClose) {
      sidebar.classList.remove('open');
      overlay.classList.remove('open');
    } else {
      sidebar.classList.toggle('open');
      overlay.classList.toggle('open');
    }
  };

  menuBtn?.addEventListener('click', () => toggleSidebar(false));
  overlay?.addEventListener('click', () => toggleSidebar(true));

  refreshIcons();
}

export function refreshSidebarDeviceStatus() {
  const widget = document.getElementById('sidebar-device-widget');
  if (!widget) return;
  const state = loadDemoState();
  const online = isDeviceOnline(state.device);
  widget.innerHTML = `
    <div class="sidebar-device-top">
      <span>${state.device.device_id}</span>
      <span class="badge ${online ? 'badge-success' : 'badge-danger'}">
        <span class="status-dot ${online ? 'online' : 'offline'}"></span>
        ${online ? 'Online' : 'Offline'}
      </span>
    </div>
    <div class="sidebar-device-meta">
      Sync: ${formatRelativeTime(state.device.last_seen)}
    </div>
  `;
}

export function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

export function showToast(message, variant = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const el = document.createElement('div');
  el.className = `toast ${variant}`;
  el.textContent = message;
  container.appendChild(el);

  setTimeout(() => {
    el.remove();
  }, 3400);
}
