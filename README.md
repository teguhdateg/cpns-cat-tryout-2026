# Tryout CAT CPNS 2026 (SKD & SKB)

Aplikasi web simulasi ujian **CAT BKN CPNS 2026** berbasis **Next.js (App Router)**, **Google Gemini AI**, dan **Supabase**, disesuaikan dengan kisi-kisi **KepmenPANRB Nomor 674 Tahun 2026**.

## Fitur Utama

- **Mode Full CAT & Quick Test**
  - **Full CAT**: 110 soal SKD (100 menit) & 100 soal SKB (90 menit).
  - **Quick Test**: 11 soal SKD (10 menit) & 10 soal SKB (9 menit) untuk pengujian cepat di localhost.
- **Kisi-Kisi CPNS 2026 (KepmenPANRB No. 674/2026)**
  - **TWK**: Soal penalaran HOTS (Nasionalisme, Integritas, Bela Negara, Pilar Negara).
  - **TIU**: Penalaran Induktif (menggantikan Analogi), Silogisme & Analitis kompleks, Numerik, serta **Matriks Figural $3 \times 3$ SVG** deterministik tanpa bocoran pola.
  - **TKP**: Skenario dilematis ASN BerAKHLAK dengan bobot skor 1–5.
  - **SKB**: Disesuaikan otomatis dengan Instansi & Jabatan (termasuk fokus teknis *Pranata Komputer Ahli Pertama*).
- **Evaluasi & Prediksi Kelolosan**
  - Cek *Passing Grade* per formasi (*Umum*, *Cumlaude*, *Putra/Putri Papua*, *Penyandang Disabilitas*).
  - Pembobotan Nilai Akhir: `(SKD / 550 × 40) + (SKB / 500 × 60)`.
  - Pembahasan soal SKD & SKB, **Trik Cepat**, dan **Rekomendasi Materi Belajar (Analisis Gemini AI)** untuk kedua tahap ujian.
- **Grafik Tren Nilai & Riwayat Sesi**
  - Seluruh hasil tersimpan di Supabase (`tryout_sessions`) dan ditampilkan dalam grafik tren interaktif (Recharts) per email peserta, lengkap dengan fitur buka ulang pembahasan.

## Tangkapan Layar

| Beranda (Konfigurasi Peserta) | Beranda (Grafik Tren & Riwayat Sesi) |
| --- | --- |
| ![Beranda Konfigurasi](./docs/screenshots/Beranda-1.png) | ![Beranda Grafik Tren](./docs/screenshots/Beranda-2.png) |

| Simulasi Ujian CAT BKN | Evaluasi SKD & Pembahasan |
| --- | --- |
| ![Simulasi CAT](./docs/screenshots/tryout-session.png) | ![Evaluasi SKD](./docs/screenshots/Review.png) |

### Evaluasi Akhir (SKD + SKB) & Rekomendasi Belajar AI

![Evaluasi Akhir Lengkap](./docs/screenshots/full-review.png)

## Tech Stack

- **Framework**: Next.js 16 (App Router) + TypeScript + Tailwind CSS
- **AI Generator**: Google GenAI SDK (`@google/genai`, default `gemini-3.5-flash-lite`)
- **Database**: Supabase (`@supabase/ssr`, `@supabase/supabase-js`)
- **Visualisasi & Ikon**: Recharts, Lucide React

## Menjalankan di Localhost

1. Buat file `.env.local` di root project:
   ```env
   GEMINI_API_KEY=your_gemini_api_key
   GEMINI_MODEL=gemini-3.5-flash-lite
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```
2. Jalankan migrasi SQL di `supabase/migrations/001_tryout_sessions.sql` pada proyek Supabase Anda.
3. Install dependency dan jalankan development server:
   ```bash
   npm install
   npm run dev
   ```
4. Buka `http://localhost:3000` di browser.
