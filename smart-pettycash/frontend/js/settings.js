import {
  loadDemoState,
  getCurrentBalance,
  updateDemoSettings,
  resetDemoBalance,
  resetAllDemoSampleData,
  formatRupiah
} from './demo-data.js';
import { initLayout, showToast } from './layout.js';

function populateForm() {
  const state = loadDemoState();
  const currentBalance = getCurrentBalance(state);

  document.getElementById('input-device-id').value = state.device.device_id;
  document.getElementById('input-device-name').value = state.device.device_name;
  document.getElementById('input-target-savings').value = state.settings.target_savings;
  document.getElementById('input-max-balance').value = state.settings.max_balance;

  document.getElementById('settings-current-balance').textContent = formatRupiah(currentBalance);
  document.getElementById('modal-balance-text').textContent = formatRupiah(currentBalance);

  const resetBtn = document.getElementById('btn-open-reset-modal');
  resetBtn.disabled = currentBalance === 0;
}

document.addEventListener('DOMContentLoaded', () => {
  initLayout('settings');
  populateForm();

  const form = document.getElementById('settings-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const deviceName = document.getElementById('input-device-name').value.trim();
    const targetSavings = Number(document.getElementById('input-target-savings').value);
    const maxBalance = Number(document.getElementById('input-max-balance').value);

    if (!deviceName) {
      showToast('Nama perangkat tidak boleh kosong.', 'danger');
      return;
    }
    if (!Number.isFinite(targetSavings) || targetSavings < 1000) {
      showToast('Target tabungan minimal Rp1.000.', 'danger');
      return;
    }
    if (!Number.isFinite(maxBalance) || maxBalance < targetSavings) {
      showToast('Batas maksimum saldo harus lebih besar atau sama dengan target tabungan.', 'danger');
      return;
    }

    updateDemoSettings({
      device_name: deviceName,
      target_savings: targetSavings,
      max_balance: maxBalance
    });
    populateForm();
    showToast('Pengaturan berhasil disimpan (Mode DEMO).', 'success');
  });

  const resetModal = document.getElementById('reset-modal');
  document.getElementById('btn-open-reset-modal').addEventListener('click', () => {
    populateForm();
    resetModal.classList.add('open');
  });

  document.getElementById('btn-cancel-reset').addEventListener('click', () => {
    resetModal.classList.remove('open');
  });

  document.getElementById('btn-confirm-reset').addEventListener('click', () => {
    const { changed } = resetDemoBalance();
    resetModal.classList.remove('open');
    populateForm();
    if (changed) {
      showToast('Saldo direset menjadi Rp0. Riwayat transaksi tetap tersimpan.', 'success');
    } else {
      showToast('Saldo sudah Rp0.', 'info');
    }
  });

  document.getElementById('btn-restore-demo').addEventListener('click', () => {
    resetAllDemoSampleData();
    populateForm();
    showToast('Data sample DEMO berhasil dipulihkan ke kondisi awal.', 'success');
  });
});
