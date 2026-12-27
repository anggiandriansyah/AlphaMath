# AlphaMath

Aplikasi belajar matematika online & offline (PWA) dari jenjang **SD hingga Kuliah + Olimpiade & Logika (200 level)** dengan identitas visual **Alpha Owl (Matcha & Peach)**.

- **Live App**: https://alphamath-vert.vercel.app/
- **Repository**: https://github.com/anggiandriansyah/AlphaMath
- **Tagline**: *Learn Math, Unlock Your Future!*

## Fitur Utama
- **200 Level Matematika**:
  - SD (Level 1–40)
  - SMP (Level 41–80)
  - SMA/SMK (Level 81–120)
  - Kuliah (Level 121–160)
  - Olimpiade & Logika (Level 161–200)
- **Latihan & Ujian**:
  - Latihan bebas timer dengan soal acak yang bisa diulang.
  - Ujian ber-timer dengan SFX detak jam, hanya 1x percobaan, membuka level berikutnya jika nilai ≥ 70, dan menghasilkan **sertifikat PNG 1200×675**.
- **Akun Online & Leaderboard (Supabase)**:
  - Daftar/Masuk menggunakan **username + password** (tanpa wajib verifikasi email).
  - Sinkronisasi progres, riwayat nilai, dan papan peringkat harian/mingguan/umum dengan filter jenjang.
- **Offline-First PWA**:
  - `manifest.json` + `sw.js` menyimpan seluruh aplikasi dan 200 level di cache lokal.
- **Gamifikasi & Fitur Pendukung**:
  - Level pengguna 1–50, 11 bingkai avatar, **5 outfit Alpha Owl** yang terbuka dari EXP.
  - **Game Center** (Speed Calculation, Tebak Rumus, Benar/Salah) & **Tantangan 1v1 (Kode Room 6 Digit)**.
  - **Alpha AI Tutor** lokal bertahap + pratinjau unggah foto soal.
  - **Formula Book**, **Bookmark**, **Study Planner**, **Grafik Perkembangan 7 Hari**, **Topik Perlu Diulang**, dan **Ekspor JSON/CSV**.

## Membungkus PWA Menjadi Android APK (Opsional)
1. **Trusted Web Activity (TWA / Bubblewrap)**:
   ```bash
   npm install -g @bubblewrap/cli
   bubblewrap init --manifest=https://alphamath-vert.vercel.app/manifest.json
   bubblewrap build
   ```
2. **Atau Capacitor**:
   ```bash
   npm install @capacitor/core @capacitor/cli @capacitor/android
   npx cap init AlphaMath id.alphamath.app --web-dir=.
   npx cap add android
   ```

## Reset Otomatis Leaderboard di Supabase
Aktifkan ekstensi `pg_cron` di Supabase Dashboard lalu jalankan komentar SQL di bagian bawah [supabase/schema.sql](supabase/schema.sql).
