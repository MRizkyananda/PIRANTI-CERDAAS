# PIRANTI-CERDAAS — Smart-PettyCash

Proyek sistem celengan pintar berbasis Internet of Things (IoT) menggunakan **ESP32 DevKit V1**, sensor warna **TCS3200**, sensor **Infrared**, **LCD 16x2 I2C**, dan aplikasi web monitoring **Smart-PettyCash** berbasis **Supabase**.

## Status Pengembangan

- [x] **Tahap 1:** Perencanaan sistem, arsitektur, wiring, dan struktur proyek
- [x] **Tahap 2:** Pembuatan Frontend Web Application (Mode `DEMO` — HTML5, CSS3, JS, Chart.js, Lucide Icons)
- [ ] **Tahap 3:** Setup Database Supabase (PostgreSQL, Migrations, RLS)
- [ ] **Tahap 4:** Integrasi Frontend, Edge Functions, dan Supabase Realtime
- [ ] **Tahap 5:** Firmware ESP32, kalibrasi TCS3200, dan integrasi hardware
- [ ] **Tahap 6:** Pengujian fisik & end-to-end
- [ ] **Tahap 7:** Dokumentasi lengkap

## Struktur Proyek

```text
PIRANTI-CERDAAS/
├── .gitignore
├── README.md
└── smart-pettycash/
    └── frontend/
        ├── index.html          # Dashboard utama
        ├── transactions.html   # Riwayat transaksi
        ├── statistics.html     # Statistik keuangan (Chart.js)
        ├── devices.html        # Monitoring perangkat IoT
        ├── settings.html       # Pengaturan & reset saldo
        ├── css/
        │   ├── style.css
        │   └── responsive.css
        └── js/
            ├── demo-data.js    # State & data DEMO sementara (Tahap 2)
            ├── layout.js       # Komponen navigasi & utilitas UI
            ├── dashboard.js
            ├── transactions.js
            ├── statistics.js
            ├── devices.js
            └── settings.js
```

## Cara Menjalankan Frontend (Mode DEMO)

1. Buka folder `smart-pettycash/frontend/` menggunakan **Visual Studio Code**.
2. Jalankan menggunakan ekstensi **Live Server** atau melalui terminal lokal:
   ```bash
   cd smart-pettycash/frontend
   python -m http.server 5500
   ```
3. Buka browser dan akses `http://localhost:5500/index.html`.

> **Catatan:** Pada Tahap 2 ini seluruh data masih menggunakan **Data DEMO lokal** (`localStorage`) dan belum terhubung ke database Supabase maupun perangkat fisik ESP32.
