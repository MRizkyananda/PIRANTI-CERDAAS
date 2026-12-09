import {
  loadDemoState,
  formatRupiah,
  toLocalDateInput,
  VALID_DENOMINATIONS
} from './demo-data.js';
import { initLayout } from './layout.js';

function getWeekStart(date) {
  const dt = new Date(date);
  const day = dt.getDay();
  const diff = day === 0 ? -6 : 1 - day; // Senin sebagai awal minggu
  dt.setDate(dt.getDate() + diff);
  dt.setHours(0, 0, 0, 0);
  return dt;
}

function renderSummaryKPIs(state) {
  const deposits = state.transactions.filter((t) => t.transaction_type === 'deposit');
  const validDeposits = deposits.filter((t) => t.detection_status === 'valid');
  const unknownDeposits = deposits.filter((t) => t.detection_status === 'unknown');

  const totalInflow = validDeposits.reduce((sum, t) => sum + t.amount, 0);
  document.getElementById('stat-total-inflow').textContent = formatRupiah(totalInflow);
  document.getElementById('stat-valid-bills').textContent = `${validDeposits.length} lembar`;

  const counts = {};
  validDeposits.forEach((t) => {
    counts[t.amount] = (counts[t.amount] || 0) + 1;
  });
  const topEntry = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  if (topEntry) {
    document.getElementById('stat-top-denom').textContent = formatRupiah(Number(topEntry[0]));
    document.getElementById('stat-top-denom-note').textContent = `Masuk sebanyak ${topEntry[1]} lembar`;
  }

  const rate = deposits.length ? Math.round((validDeposits.length / deposits.length) * 100) : 0;
  document.getElementById('stat-valid-rate').textContent = `${rate}%`;
  document.getElementById('stat-unknown-note').textContent = `${unknownDeposits.length} kali ditolak (UNKNOWN)`;
}

function renderDailyChart(validDeposits) {
  const labels = [];
  const data = [];
  for (let i = 9; i >= 0; i--) {
    const dt = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    const key = toLocalDateInput(dt);
    labels.push(dt.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }));
    data.push(
      validDeposits
        .filter((t) => toLocalDateInput(new Date(t.created_at)) === key)
        .reduce((sum, t) => sum + t.amount, 0)
    );
  }

  new window.Chart(document.getElementById('daily-income-chart'), {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Pemasukan Harian',
          data,
          backgroundColor: '#2563eb',
          borderRadius: 7
        }
      ]
    },
    options: baseBarOptions()
  });
}

function renderWeeklyChart(validDeposits) {
  const labels = [];
  const data = [];
  const currentWeekStart = getWeekStart(new Date());

  for (let i = 5; i >= 0; i--) {
    const start = new Date(currentWeekStart);
    start.setDate(start.getDate() - i * 7);
    const end = new Date(start);
    end.setDate(end.getDate() + 7);

    labels.push(
      `Mgg ${start.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })}`
    );
    data.push(
      validDeposits
        .filter((t) => {
          const ts = new Date(t.created_at).getTime();
          return ts >= start.getTime() && ts < end.getTime();
        })
        .reduce((sum, t) => sum + t.amount, 0)
    );
  }

  new window.Chart(document.getElementById('weekly-income-chart'), {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Pemasukan Mingguan',
          data,
          borderColor: '#0ea5e9',
          backgroundColor: 'rgba(14, 165, 233, 0.16)',
          fill: true,
          tension: 0.32,
          pointRadius: 4,
          pointBackgroundColor: '#0b1f3a'
        }
      ]
    },
    options: baseBarOptions()
  });
}

function renderMonthlyChart(validDeposits) {
  const labels = [];
  const data = [];
  const now = new Date();

  for (let i = 5; i >= 0; i--) {
    const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const yr = dt.getFullYear();
    const mo = dt.getMonth();
    labels.push(dt.toLocaleDateString('id-ID', { month: 'short', year: '2-digit' }));
    data.push(
      validDeposits
        .filter((t) => {
          const d = new Date(t.created_at);
          return d.getFullYear() === yr && d.getMonth() === mo;
        })
        .reduce((sum, t) => sum + t.amount, 0)
    );
  }

  new window.Chart(document.getElementById('monthly-income-chart'), {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Pemasukan Bulanan',
          data,
          backgroundColor: '#0b1f3a',
          hoverBackgroundColor: '#2563eb',
          borderRadius: 7
        }
      ]
    },
    options: baseBarOptions()
  });
}

function renderDenominationChart(validDeposits) {
  const labels = VALID_DENOMINATIONS.map((d) => formatRupiah(d));
  const counts = VALID_DENOMINATIONS.map(
    (d) => validDeposits.filter((t) => t.amount === d).length
  );

  new window.Chart(document.getElementById('denomination-chart'), {
    type: 'doughnut',
    data: {
      labels,
      datasets: [
        {
          data: counts,
          backgroundColor: ['#93c5fd', '#38bdf8', '#2563eb', '#1d4ed8', '#0b1f3a', '#10b981'],
          borderWidth: 2,
          borderColor: '#ffffff'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '62%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: { boxWidth: 12, padding: 14 }
        },
        tooltip: {
          callbacks: {
            label: (ctx) => ` ${ctx.label}: ${ctx.raw} lembar`
          }
        }
      }
    }
  });
}

function baseBarOptions() {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => ` ${formatRupiah(ctx.raw)}`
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
      x: { grid: { display: false } }
    }
  };
}

document.addEventListener('DOMContentLoaded', () => {
  initLayout('statistics');
  const state = loadDemoState();
  const validDeposits = state.transactions.filter(
    (t) => t.transaction_type === 'deposit' && t.detection_status === 'valid'
  );

  renderSummaryKPIs(state);
  if (window.Chart) {
    renderDailyChart(validDeposits);
    renderWeeklyChart(validDeposits);
    renderMonthlyChart(validDeposits);
    renderDenominationChart(validDeposits);
  }
});
