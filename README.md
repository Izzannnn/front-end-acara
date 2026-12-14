# TixLy Web

Frontend web aplikasi tiket acara musik TixLy untuk dua role: **member** (pembeli) dan **admin**.
Backend (Express + MongoDB) ada di repo terpisah `back-end-acara`; kontrak API ada di Swagger backend (`/api-docs`).

## Stack

- Next.js 14 (Pages Router) + TypeScript
- NextUI 2.4.6, Tailwind CSS 3, Framer Motion, GSAP
- React Query v5, Axios, React Hook Form + Yup
- NextAuth v4 (credentials, token backend disimpan di cookie sesi httpOnly)
- recharts (grafik admin), qrcode.react (QR e-ticket), @yudiel/react-qr-scanner (scan admin), react-hot-toast, dayjs

## Menjalankan lokal

Butuh Node.js 22.18 atau lebih baru (`npm run check` menjalankan TypeScript langsung lewat Node) dan backend yang bisa diakses (lokal atau preview Vercel).

1. `npm install`
2. Salin `.env.example` menjadi `.env.local`, lalu isi nilainya (lihat tabel di bawah).
3. `npm run dev`, lalu buka http://localhost:3000

Pastikan `CORS_ORIGINS` di backend memuat `http://localhost:3000`.

Perintah lain:

| Perintah | Fungsi |
| --- | --- |
| `npm run lint` | ESLint |
| `npm run check` | Self-check util tanpa browser (`scripts/check-utils.mts`): poin, countdown, zona waktu, redirect aman, filter gambar, dll. |
| `npm run build` | Build produksi (sekaligus cek tipe) |
| `npm run start` | Menjalankan hasil build |

## Environment

Nilai tidak pernah di-commit. Hanya variabel `NEXT_PUBLIC_*` yang masuk ke bundle browser.

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Ya | URL API backend, diakhiri `/api` |
| `NEXTAUTH_SECRET` | Ya | String acak panjang untuk NextAuth (rahasia, server saja) |
| `NEXTAUTH_URL` | Produksi | URL publik frontend. Di Vercel boleh kosong untuk domain bawaan, wajib untuk domain kustom |
| `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY` | Ya | Client Key Midtrans (Sandbox saat pengembangan). Server Key hanya di backend |
| `NEXT_PUBLIC_MIDTRANS_ENV` | Tidak | `sandbox` (bawaan) atau `production` |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Tidak | Email kontak di footer, S&K, dan info refund. Kosong = tautan disembunyikan |

## Deploy ke Vercel

1. Import repo ini di Vercel (framework terdeteksi Next.js, tanpa pengaturan build khusus).
2. Isi environment variables di atas untuk Production dan Preview. Preview sebaiknya memakai backend preview dan Midtrans Sandbox.
3. Deploy, lalu tambahkan URL frontend ke `CORS_ORIGINS` backend dan isi `FRONTEND_URL` backend (dipakai untuk tautan aktivasi dan reset password di email).
4. Di dashboard Midtrans, set Notification URL ke `https://<backend>/api/payments/webhook` (Sandbox dan Production masing-masing).
5. Cek cepat setelah deploy: `/home` tampil, login member, checkout Sandbox sampai e-ticket muncul, login admin, scan QR (butuh HTTPS untuk kamera).

## Struktur

```
src/
  pages/            rute (Pages Router); admin di pages/admin
  components/
    layouts/        PublicLayout (navbar + footer), DashboardLayout (admin), AuthLayout
    views/          satu folder per halaman (logika + tampilan)
    commons/        komponen bersama (EventCard, PosterImage, NotificationBell, ErrorBoundary, ...)
    ui/             komponen dasar (Button, Card, Input, Badge, ConfirmModal, ...)
  hooks/            useViewer, useMe, query hooks
  services/         pemanggil API (Axios)
  libs/             axios instance, NextAuth helper, React Query client, Midtrans Snap loader
  utils/            fungsi murni yang diuji lewat npm run check
  middleware.ts     proteksi rute member dan admin
```

Rute utama:

- Publik: `/`, `/home`, `/event/[slug]`, `/panduan`, `/faq`, `/syarat-ketentuan`, `/kebijakan-privasi`, `/auth/*`
- Member: `/checkout`, `/payment-status/[orderCode]`, `/tickets`, `/tickets/[orderCode]`, `/rewards`, `/wishlist`, `/profile`, `/notifications`
- Admin: `/admin/dashboard`, `/admin/events`, `/admin/events/create`, `/admin/events/[id]`, `/admin/categories`, `/admin/transactions`, `/admin/finance`, `/admin/scan`, `/admin/users`, `/admin/announcements`, `/admin/settings`
- Alias dari spesifikasi: `/login`, `/register`, `/forgot-password`, `/reset-password`, dan `/admin/events/[id]/edit` dialihkan ke rute di atas.

## Aturan penting di kode

- Query React Query untuk data user memakai `viewerKey` di key, jadi cache tidak tercampur antar akun. Cache dibersihkan saat logout atau 401.
- 401 dari API = sesi habis: logout lalu ke login dengan `callbackUrl`. Member yang membuka URL admin mendapat halaman 403.
- Popup Snap tidak dipercaya: status order selalu dibaca ulang dari `GET /orders/:code/status`.
- Hasil scan dibaca dari `data.result` (`valid` / `used` / `invalid`), bukan dari status HTTP.
- Waktu acara tampil dan diinput dalam zona acara (WIB/WITA/WIT). Uang diformat `Intl` `id-ID`.
- Gambar dari data hanya dimuat dari `res.cloudinary.com`; URL lain diganti placeholder.

## Keterbatasan yang diketahui

- Batas 5 tiket per order di halaman acara adalah konstanta klien. Bila admin mengubah "maks tiket per order", backend tetap menegakkan nilai baru, tetapi pemilih jumlah tiket belum mengikutinya (belum ada endpoint pengaturan publik).
- Pemilih acara di admin (filter transaksi, scan, pengumuman) memuat 100 acara terbaru; pilihan artis di form acara memuat semua artis aktif. Perlu diganti pencarian bila data besar.
- Pembayaran telat (uang masuk setelah order kedaluwarsa) dan refund acara batal hanya ditandai; penyelesaiannya manual di luar sistem.
- Notifikasi hanya in-app (polling 30 detik), tanpa push.
- Scan QR butuh HTTPS (atau localhost) dan izin kamera; input kode manual tersedia sebagai cadangan.
- Tidak ada fitur tutup akun mandiri; permintaan hapus akun lewat kontak admin.
