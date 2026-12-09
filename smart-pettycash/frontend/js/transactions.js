import {
  loadDemoState,
  getSortedTransactions,
  formatRupiah,
  formatDateID,
  formatTimeID,
  toLocalDateInput
} from './demo-data.js';
import { initLayout, refreshIcons } from './layout.js';

const PAGE_SIZE = 8;
let currentPage = 1;

function getFilterValues() {
  return {
    query: document.getElementById('search-input').value.trim().toLowerCase(),
    dateFrom: document.getElementById('date-from').value,
    dateTo: document.getElementById('date-to').value,
    nominal: document.getElementById('nominal-filter').value,
    sortOrder: document.getElementById('sort-order').value
  };
}

function renderTransactions() {
  const state = loadDemoState();
  const filters = getFilterValues();
  const sorted = getSortedTransactions(state, filters.sortOrder);

  const filtered = sorted.filter((tx) => {
    if (filters.query) {
      const hay = `${tx.id} ${tx.event_id} ${tx.transaction_type} ${tx.detection_status} ${tx.amount}`.toLowerCase();
      if (!hay.includes(filters.query)) return false;
    }

    const txDateStr = toLocalDateInput(new Date(tx.created_at));
    if (filters.dateFrom && txDateStr < filters.dateFrom) return false;
    if (filters.dateTo && txDateStr > filters.dateTo) return false;

    if (filters.nominal !== 'all') {
      if (Number(filters.nominal) !== tx.amount) return false;
    }

    return true;
  });

  document.getElementById('tx-total-badge').textContent = `${filtered.length} Transaksi`;

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  if (currentPage > totalPages) currentPage = totalPages;

  const startIdx = (currentPage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);

  const tbody = document.getElementById('transactions-tbody');
  if (!pageItems.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="empty-state">Tidak ada transaksi yang cocok dengan filter pencarian.</td>
      </tr>
    `;
  } else {
    tbody.innerHTML = pageItems
      .map((tx) => {
        const typeBadge =
          tx.transaction_type === 'reset'
            ? '<span class="badge badge-warning">Reset Saldo</span>'
            : '<span class="badge badge-info">Uang Masuk</span>';

        const statusBadge =
          tx.detection_status === 'valid'
            ? '<span class="badge badge-success">Valid</span>'
            : '<span class="badge badge-danger">Unknown</span>';

        const amountText =
          tx.detection_status === 'unknown'
            ? 'Rp0'
            : (tx.amount > 0 ? '+' : '') + formatRupiah(tx.amount);

        return `
        <tr>
          <td>
            <div class="mono" style="font-weight: 700;">${tx.id}</div>
            <div class="mono" style="font-size: 0.72rem; color: var(--text-muted);">${tx.event_id}</div>
          </td>
          <td>${formatDateID(tx.created_at)}</td>
          <td class="mono">${formatTimeID(tx.created_at)}</td>
          <td class="mono" style="font-weight: 700;">${amountText}</td>
          <td>${typeBadge}</td>
          <td>${statusBadge}</td>
          <td class="mono">${formatRupiah(tx.balance_after)}</td>
        </tr>
      `;
      })
      .join('');
  }

  renderPagination(filtered.length, totalPages);
  refreshIcons();
}

function renderPagination(totalItems, totalPages) {
  const bar = document.getElementById('pagination-bar');
  const start = totalItems === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const end = Math.min(totalItems, currentPage * PAGE_SIZE);

  let buttonsHtml = `
    <button class="page-btn" data-page="${currentPage - 1}" ${currentPage <= 1 ? 'disabled' : ''}>Prev</button>
  `;
  for (let p = 1; p <= totalPages; p++) {
    buttonsHtml += `
      <button class="page-btn ${p === currentPage ? 'active' : ''}" data-page="${p}">${p}</button>
    `;
  }
  buttonsHtml += `
    <button class="page-btn" data-page="${currentPage + 1}" ${currentPage >= totalPages ? 'disabled' : ''}>Next</button>
  `;

  bar.innerHTML = `
    <div class="pagination-info">Menampilkan ${start}–${end} dari ${totalItems} transaksi</div>
    <div class="pagination-controls">${buttonsHtml}</div>
  `;

  bar.querySelectorAll('.page-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = Number(btn.dataset.page);
      if (target >= 1 && target <= totalPages) {
        currentPage = target;
        renderTransactions();
      }
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initLayout('transactions');
  renderTransactions();

  ['search-input', 'date-from', 'date-to', 'nominal-filter', 'sort-order'].forEach((id) => {
    document.getElementById(id).addEventListener('input', () => {
      currentPage = 1;
      renderTransactions();
    });
  });

  document.getElementById('btn-reset-filters').addEventListener('click', () => {
    document.getElementById('search-input').value = '';
    document.getElementById('date-from').value = '';
    document.getElementById('date-to').value = '';
    document.getElementById('nominal-filter').value = 'all';
    document.getElementById('sort-order').value = 'desc';
    currentPage = 1;
    renderTransactions();
  });
});
