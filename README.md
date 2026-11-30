# THIS MY WEBSITE — Frontend

Aplikasi web untuk **membuat website dengan AI**. Seseorang menuliskan website yang ia
inginkan, AI membuatnya (tampilan dan isinya), menampilkan hasilnya, lalu menerbitkannya
ke sebuah alamat publik. Pengguna tidak pernah melihat kode atau istilah teknis.

Repositori ini berisi antarmuka pengguna. Bagian lainnya:

| Repositori | Isi |
| --- | --- |
| `agentic-ai-fe` (ini) | Aplikasi untuk pengguna: membuat, mengubah, dan menerbitkan website |
| `agentic-ai-be` | API (Go), pekerja AI yang menulis website, pemeriksa build, dan penjalan website |
| `admin-agentic-ai` | Konsol admin: pengguna, model AI, website, top-up kredit, log |

Rencana dan semua keputusan produk ada di [`WEBSITE-BUILDER.md`](WEBSITE-BUILDER.md).
Aturan tampilan ada di [`DESIGN.md`](DESIGN.md).

## Fitur

- Membuat website dari deskripsi: pertanyaan singkat, pilihan tampilan, ringkasan, lalu "Buat"
- Melihat proses pembuatan dan hasilnya (tampilan komputer dan HP)
- Meminta perubahan lewat kotak teks, kembali ke versi sebelumnya
- Menambah foto dan logo, membaca pesan dari pengunjung, menampilkan ucapan buku tamu
- Menerbitkan website ke alamatnya sendiri, lalu membagikannya (WhatsApp, kode QR)
- Galeri website buatan orang lain yang bisa ditiru
- Kredit: saldo, riwayat, dan top-up dengan bukti transfer
- Akun: masuk dengan e-mail, kode e-mail, atau Google; pengaturan akun, tampilan, dan notifikasi
- Panduan pengguna, termasuk halaman "Efek website"
- Bahasa Indonesia dan Inggris, tema terang dan gelap

## Teknologi

- React 19, TypeScript, Vite 8
- Tailwind CSS 4 dengan komponen berbasis Radix (`src/components/ui`)
- TanStack Router (rute dari file) dan TanStack Query
- Zustand untuk state login
- i18next untuk dua bahasa
- React Hook Form dan Zod untuk formulir
- Vitest dengan Playwright (Chromium) untuk pengujian di browser

## Susunan folder

```
src/
  main.tsx              Titik awal aplikasi: router, query client, provider
  routes/               Satu file per halaman (TanStack Router); hanya menghubungkan ke fitur
    (auth)/             Masuk, daftar, lupa sandi, kode OTP
    (errors)/           Halaman 401, 403, 404, 500, 503
    _authenticated/     Halaman di dalam aplikasi (website, kredit, pengaturan, panduan)
  routeTree.gen.ts      Dibuat otomatis oleh TanStack Router, jangan diubah manual
  features/             Kode per fitur; tiap fitur punya index.tsx (halaman) dan bila perlu:
                          components/  bagian tampilan fitur
                          data/api.ts  panggilan ke backend
                          hooks/       React hook milik fitur
                          lib/         fungsi bantu milik fitur
    sites/              Pembuat website (fitur utama)
      setup-wizard/     Langkah sebelum membuat: pertanyaan, data usaha, tampilan, ringkasan
      builder/          Layar setelah dibuat: percakapan, pratinjau, kode, perubahan
    auth/               Masuk dan daftar
    credits/            Saldo dan top-up kredit
    settings/           Akun, tampilan, layar, notifikasi
    docs/               Panduan pengguna dan "Efek website"
    feedback/           Kirim saran dan laporan
    overview/           Ringkasan website milik pengguna
    profile/, errors/   Profil dan halaman galat
  components/           Komponen yang dipakai banyak fitur
    ui/                 Komponen dasar (Button, Dialog, Input, ...)
    layout/             Kerangka aplikasi: sidebar, header, Main
  lib/                  Fungsi bersama: sesi login, cookie, penanganan galat, utils
    api/                Klien HTTP, alamat backend, akun, kode e-mail
  stores/               State global (login)
  context/              Provider tema, huruf, tata letak, pencarian
  hooks/                Hook umum
  i18n/                 Pengaturan bahasa dan teks (locales/en.json, locales/id.json)
  styles/               CSS global dan warna tema (theme.css)
  assets/               Logo dan ikon
  test-utils/           Bantuan untuk pengujian
scripts/                Pemeriksa aturan desain (check-design.mjs) dan pengujiannya
deploy/                 Konfigurasi nginx untuk image Docker
```

Aturan yang dipakai di seluruh kode:

- Halaman di `routes/` tipis; isinya ada di `features/<nama>/`.
- Panggilan ke backend ada di `data/api.ts` milik fiturnya, atau `lib/api/` bila dipakai banyak fitur.
- Setiap teks lewat `t()` dan ada di kedua file bahasa.
- Berkas uji (`*.test.ts`, `*.test.tsx`) berada di sebelah berkas yang diuji.

## Menjalankan

Butuh Node.js dan npm, serta backend `agentic-ai-be` yang berjalan.

```bash
npm install
cp .env.example .env      # Windows PowerShell: Copy-Item .env.example .env
npm run dev               # http://localhost:5173
```

Isi `.env`:

| Variabel | Arti |
| --- | --- |
| `VITE_API_BASE_URL` | Alamat backend tanpa `/api`, misalnya `http://localhost:8081` |
| `VITE_GOOGLE_CLIENT_ID` | Client ID Google, bila masuk dengan Google dipakai |

Jangan menaruh kunci rahasia di variabel `VITE_`: nilainya terlihat di browser.
Pastikan backend mengizinkan alamat frontend lewat pengaturan CORS-nya.

## Perintah

| Perintah | Kegunaan |
| --- | --- |
| `npm run dev` | Server pengembangan |
| `npm run build` | Cek TypeScript dan build produksi ke `dist/` |
| `npm run lint` | ESLint |
| `npm test` | Semua pengujian di Chromium (tanpa jendela) |
| `npm run design:check` | Cek aturan `DESIGN.md` pada perubahan dibanding `main` |
| `npm run knip` | Cari file, export, dan paket yang tidak dipakai |
| `npm run format` | Rapikan format dengan Prettier |

Pengujian pertama kali butuh Chromium Playwright: `npm run test:browser:install`.

## Docker

`Dockerfile` membuat build produksi dan menyajikannya dengan nginx
(`deploy/nginx.conf`, `deploy/security-headers.conf`).
