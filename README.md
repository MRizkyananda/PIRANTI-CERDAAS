# PIRANTI-CERDAAS — Smart-PettyCash

Proyek sistem celengan pintar berbasis Internet of Things (IoT) menggunakan **ESP32 DevKit V1**, sensor warna **TCS3200**, sensor **Infrared**, **LCD 16x2 I2C**, dan aplikasi mobile **React Native (Expo)** serta web monitoring **Smart-PettyCash** berbasis **Supabase**.

## Status Pengembangan

- [x] **Tahap 1:** Perencanaan sistem, arsitektur, wiring, dan struktur proyek
- [x] **Tahap 2A:** Frontend Web Responsif (Mode `DEMO` — HTML5, CSS3, JS, Chart.js)
- [x] **Tahap 2B:** Aplikasi Mobile React Native Expo (Mode `DEMO` — Expo SDK 58, React Navigation, SVG Charts, AsyncStorage)
- [ ] **Tahap 3:** Setup Database Supabase (PostgreSQL, Migrations, RLS)
- [ ] **Tahap 4:** Integrasi Aplikasi Mobile, Edge Functions, dan Supabase Realtime
- [ ] **Tahap 5:** Firmware ESP32, kalibrasi TCS3200, dan integrasi hardware
- [ ] **Tahap 6:** Pengujian fisik & end-to-end
- [ ] **Tahap 7:** Dokumentasi lengkap

## Struktur Proyek

```text
PIRANTI-CERDAAS/
├── .gitignore
├── README.md
└── smart-pettycash/
    ├── mobile/                 # Aplikasi Mobile Utama (React Native Expo)
    │   ├── App.js
    │   ├── app.json
    │   └── src/
    │       ├── components/     # DemoBanner, StatusBadge, SVG Charts
    │       ├── data/           # demoStore.js (AsyncStorage DEMO Tahap 2)
    │       ├── screens/        # Dashboard, Transactions, Statistics, Devices, Settings
    │       └── theme/          # Palet warna Navy & Light Blue
    └── frontend/               # Referensi UI Web Responsif (dipertahankan)
```

## Cara Menjalankan Aplikasi Mobile (Windows + Expo Go)

1. Buka terminal PowerShell, masuk ke folder mobile:
   ```powershell
   cd C:\Users\atmad\.gemini\antigravity\scratch\PIRANTI-CERDAAS\smart-pettycash\mobile
   ```
2. Jalankan Expo Dev Server (gunakan `npx.cmd` jika PowerShell memblokir script `.ps1`):
   ```powershell
   npx.cmd expo start
   ```
3. Install aplikasi **Expo Go** di HP Android/iOS Anda (pastikan HP dan laptop terhubung ke WiFi yang sama).
4. Scan QR Code yang muncul di terminal menggunakan **Expo Go** (Android) atau Camera (iOS).

> **Catatan:** Pada Tahap 2 ini aplikasi mobile masih menggunakan **Data DEMO lokal** (`AsyncStorage`) sebelum integrasi ke Supabase pada Tahap 3–4.
