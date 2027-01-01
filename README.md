# K4PetCare

Platform klinik hewan **K4PetCare Kediri**: landing page, portal pelanggan, dan portal pegawai dalam satu aplikasi **ASP.NET Core + Inertia + React (Vite)**.

Aplikasi ini merupakan hasil konsolidasi dua aplikasi Next.js (`k4petcare-client` dan `k4petcare-admin`) menjadi satu codebase frontend di `src/React`, dilayani oleh host ASP.NET Core di `src/Web`.

> Status: prototipe. Profil pegawai, unggah media R2, dan reset password pelanggan sudah memakai endpoint Inertia + backend ASP.NET Core. Data demo lain (hewan, transaksi, inventaris, dsb.) masih memakai data mock di frontend dan dapat dimigrasikan bertahap ke Inertia tanpa `fetch`/API client terpisah.

## Fitur

- **Landing page** — hero, layanan, live tracking, katalog produk, footer.
- **Portal pelanggan** — dashboard, hewan, toko, detail produk, checkout (alamat, pembayaran, status), pesanan, pengaturan, reservasi (wizard), live tracking (grooming, medis, boarding, selesai), serta halaman auth.
- **Portal pegawai** — login, profil, dan area per peran:
  - **Kasir** — POS, verifikasi Midtrans, riwayat transaksi, laporan keuangan
  - **Dokter** — antrean pasien, rekam medis, manajemen resep
  - **Groomer** — papan kanban, live status, foto before–after
  - **Admin** — dashboard, kategori, pegawai, inventaris, master data (grooming, hotel, medical), kuota, shift

## Teknologi

| Lapisan | Teknologi |
| --- | --- |
| Backend | ASP.NET Core `net10.0`, MVC, [InertiaCore](https://inertiacore.net) `3.0.0-preview.1` |
| Frontend | React 19, Inertia React 3, Vite 8, TypeScript |
| Styling | Tailwind CSS v4, shadcn/ui, `@base-ui/react`, `tw-animate-css` |
| Ikon | `lucide-react`, `@hugeicons/*` |
| Font | `@fontsource-variable/inter`, `geist`, `geist-mono` |
| Lint/format | oxlint, Prettier (+ plugin Tailwind & organize-imports) |
| Test | xUnit (`tests/UnitTest`) |

## Struktur Repository

```
.
├── K4PetCare.slnx
├── src/
│   ├── Application/        # lapisan aplikasi (.NET)
│   ├── Domain/             # domain model (.NET)
│   ├── Infrastructure/     # infrastruktur (.NET)
│   ├── Web/                # host ASP.NET Core
│   │   ├── Controllers/    # Pages, EmployeePortal, PasswordReset, Seo, Home
│   │   ├── Middleware/     # CSRF, exception, shared Inertia props
│   │   ├── Services/       # Session store profil pegawai & foto grooming
│   │   ├── Views/App.cshtml# shell HTML (metadata, tema, entry Vite)
│   │   └── wwwroot/        # aset publik + hasil build Vite
│   └── React/              # frontend (Vite + React + Inertia)
│       ├── package.json
│       ├── vite.config.ts
│       └── src/
│           ├── Pages/          # halaman Inertia
│           ├── components/     # komponen portal pelanggan
│           ├── admin-ui/       # komponen portal pegawai (gaya base-nova)
│           ├── Layouts/        # AuthLayout
│           ├── lib/            # shim Link/useRouter, tema, mock data
│           ├── App.tsx         # entry Inertia
│           └── App.css         # Tailwind + token tema
└── tests/UnitTest/         # unit test xUnit
```

## Prasyarat

- **.NET SDK 10** (`dotnet --version` → `10.x`)
- **Node.js** `>= 20.19` (disarankan 22.12+)
- **npm** 10+

## Menjalankan (Development)

Butuh dua terminal.

**Terminal 1 — Vite dev server**

```sh
cd src/React
npm install        # sekali saja
npm run dev        # http://localhost:5173
```

**Terminal 2 — ASP.NET Core**

```sh
dotnet run --project src/Web
```

Buka salah satu:

- `https://localhost:7266`
- `http://localhost:5266`

Saat `npm run dev` aktif, plugin InertiaCore menulis `src/Web/wwwroot/hot`, sehingga host ASP.NET memuat aset dari Vite (HMR). Jika `hot` tidak ada, host memakai hasil build di `src/Web/wwwroot/build`.

> `npm` harus dijalankan dari `src/React` karena `package.json` berada di sana.
> Jika `dotnet` tidak ditemukan, pastikan `$HOME/.dotnet` ada di `PATH`.

## Build & Publish

Build frontend secara manual:

```sh
cd src/React
npm run build       # output ke ../Web/wwwroot/build
```

Publish produksi (otomatis menjalankan `npm ci` + `npm run build` di `src/React`):

```sh
dotnet publish src/Web/Web.csproj -c Release
```

Build/test .NET:

```sh
dotnet build
dotnet test
```

## Script npm

| Script | Fungsi |
| --- | --- |
| `npm run dev` | Vite dev server (port 5173) |
| `npm run build` | Build produksi ke `src/Web/wwwroot/build` |
| `npm run preview` | Preview hasil build |
| `npm run lint` | oxlint (deny warnings) + Prettier check + `tsc --noEmit` |
| `npm run format` | oxlint `--fix` + Prettier `--write` |

## Konfigurasi

Seluruh konfigurasi memakai **satu file `.env` di root project** (seperti Laravel). Salin `.env.example` menjadi `.env`, lalu isi nilainya. File `.env*` sudah di-`.gitignore`.

```dotenv
# Backend (server-only)
DB_HOST=...
R2_ACCOUNT_ID=...
```

- Backend ASP.NET Core membaca `.env` lewat `EnvFileConfiguration`; variabel environment proses tetap lebih diutamakan.
- Frontend Vite membaca file yang sama lewat `envDir` di `src/React/vite.config.ts`.
- Hanya variabel berawalan `VITE_` yang masuk ke bundle browser. **Jangan pernah** memberi prefix `VITE_` pada kredensial DB, R2, SMTP, atau rahasia lain.
- Tidak ada base URL API terpisah: form dikirim lewat Inertia ke route MVC pada origin yang sama. `VITE_*` hanya untuk nilai publik yang aman masuk bundle browser.
- Untuk Docker/produksi, jangan copy `.env` ke image frontend; inject variabel backend lewat environment/secret runtime.

### Seeder Database

Semua seeder (saat ini seeder akun admin) bisa dijalankan sekaligus lewat seeder EF Core. Tambahkan variabel berikut ke `.env`:

```dotenv
ADMIN_USERNAME=admin
ADMIN_PASSWORD=ganti-password-ini
ADMIN_FULL_NAME=Administrator
```

Lalu jalankan:

```sh
dotnet run --project src/Web -- seed
```

Perintah ini menjalankan migrasi database terlebih dahulu, lalu menjalankan semua seeder yang terdaftar di `DatabaseSeeder.RunAllAsync`. Saat ini seeder memasukkan akun admin ke tabel `pegawai` jika username belum ada. Password disimpan sebagai hash PBKDF2-SHA256, bukan teks biasa. Seeder bersifat idempoten: jika akun sudah ada, tidak ada data yang diubah.

### Cloudflare R2 (Penyimpanan Media)

Unggahan media ditangani **di server** lewat abstraksi `IFileStorage` (Application) dan implementasi `R2FileStorage` (Infrastructure, AWS SDK S3-compatible `PutObject`). Browser mengirim `multipart/form-data` melalui form Inertia; backend memvalidasi ukuran/tipe, membuat nama objek acak, mengunggah ke R2, lalu mengembalikan `publicUrl`. Karena browser tidak mengunggah langsung ke R2, **bucket tidak membutuhkan CORS untuk upload**; cukup akses baca publik (custom domain atau R2.dev) untuk menampilkan media.

Langkah koneksi:

1. Di Cloudflare Dashboard → **R2**, buat bucket (mis. `k4petcare`).
2. Aktifkan akses baca publik lewat **Custom Domain** (disarankan) atau subdomain **R2.dev**. Simpan base URL-nya untuk `R2_PUBLIC_URL`.
3. Buat **R2 API Token** dengan izin **Object Read & Write**, dibatasi ke bucket tersebut. Catat Account ID, Access Key ID, dan Secret Access Key.
4. Salin `.env.example` di root project menjadi `.env`, lalu isi nilainya (jangan commit `.env`):

```dotenv
R2_ACCOUNT_ID=...
R2_ACCESS_KEY_ID=...
R2_SECRET_ACCESS_KEY=...
R2_BUCKET_NAME=k4petcare
R2_PUBLIC_URL=https://media.example.com
# Opsional; kosong = https://<R2_ACCOUNT_ID>.r2.cloudflarestorage.com
R2_ENDPOINT=
# Lama berlaku presigned URL (masih tersedia di IFileStorage, 1-60 menit)
R2_PRESIGNED_URL_EXPIRY_MINUTES=10
```

5. Restart `dotnet run --project src/Web`.

Endpoint Inertia yang memakai R2:

| Endpoint | Payload multipart | Batas |
| --- | --- | --- |
| `POST /employee-portal/profile` | `name`, `email`, `phone`, `avatar` | avatar JPG/PNG/WebP, maks. 5 MB, folder `employee-avatars` |
| `POST /employee-portal/groomer/photos` | `sessionId`, `stage` (`before`/`after`), `photo` | foto JPG/PNG/WebP, maks. 10 MB, folder `grooming` |

- Tipe yang diterima: `image/jpeg`, `image/png`, `image/webp`; folder yang diizinkan: `grooming`, `employee-avatars`, `products`, `pets`. Nama objek dibuat acak oleh server.
- Form Inertia otomatis mengirim header `X-XSRF-TOKEN` dari cookie `XSRF-TOKEN`; tidak perlu `fetch`/XHR manual.
- Jika kredensial R2 belum lengkap, kesalahan ditampilkan sebagai error validasi form (bukan crash halaman); halaman lain tetap berjalan.
- Foto grooming yang berhasil diunggah disimpan di session server (`GroomingPhotoStore`) untuk prototipe timeline sebelum tabel media tersedia di ERD.
- Bucket publik dipakai untuk media yang memang publik. Untuk dokumen sensitif (mis. bukti pembayaran), gunakan bucket privat dan presigned `GET`, bukan `publicUrl`.
- Endpoint unggah belum dilindungi autentikasi karena modul auth masih berupa prototipe; tambahkan otorisasi sebelum produksi.

### Email Transaksional (Brevo SMTP)

Pengiriman email memakai abstraksi `IEmailSender` (Application) dengan implementasi MailKit `SmtpEmailSender` (Infrastructure). Konfigurasi di `.env` root:

```dotenv
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USERNAME=your-brevo-smtp-login
SMTP_PASSWORD=your-brevo-smtp-key
SMTP_FROM_EMAIL=no-reply@k4petcare.my.id
SMTP_FROM_NAME=K4PetCare
```

- Ambil **SMTP login** dan **SMTP key** di Brevo → **Settings → SMTP & API → SMTP**. Gunakan SMTP key, **bukan API key**.
- Port `587` memakai STARTTLS; port `465` memakai SSL/TLS. `SMTP_FROM_EMAIL` harus alamat pengirim yang sudah diverifikasi di Brevo.
- Uji koneksi tanpa membuka UI:

```sh
dotnet run --project src/Web -- test-email alamat@example.com
```

Alur reset password pelanggan (`/forgot-password`) sudah memakai Brevo:

1. `POST /forgot-password/request-code` memvalidasi email, mencari `pelanggan` berdasarkan email, membuat kode 6 digit acak, menyimpannya di `IMemoryCache` selama 10 menit, lalu mengirim email via Brevo.
2. `POST /forgot-password/reset` memverifikasi kode, meng-hash password baru (PBKDF2-SHA256), menyimpan ke database, dan mengarahkan ke `/login`.
3. Respons reset selalu generik untuk email tak terdaftar agar tidak membocorkan keberadaan akun. Karena kode disimpan di memory cache, kode hilang saat restart dan skema ERD 9 entitas tidak berubah; untuk multi-instance produksi pindahkan penyimpanan kode ke cache bersama/tabel khusus.

Jika SMTP belum lengkap, form menampilkan pesan konfigurasi yang kurang; lengkapi `SMTP_*` lalu restart backend.

## Routing

Halaman dirender oleh controller Inertia (`PagesController`, `EmployeePortalController`, `HomeController`) dan file React di `src/React/src/Pages/**`.

| Area | Path |
| --- | --- |
| Landing | `/` |
| Auth pelanggan | `/login`, `/register`, `/forgot-password` |
| Portal pelanggan | `/client-portal/dashboard`, `/pets`, `/pets/new`, `/pets/mimi`, `/pets/{petId}/edit`, `/shop`, `/shop/royal-canin-adult-cat`, `/checkout/address`, `/checkout/payment`, `/checkout/status`, `/orders`, `/settings`, `/reservations`, `/reservations/new`, `/reservations/new/pet`, `/reservations/new/schedule`, `/reservations/new/summary`, `/tracking`, `/tracking/medical`, `/tracking/boarding`, `/tracking/completed` |
| Auth pegawai | `/employee-portal/login`, `/employee-portal/forgot-password` |
| Profil pegawai | `/employee-portal/profile` |
| Kasir | `/employee-portal/cashier/pos`, `/cashier/payments`, `/cashier/transactions`, `/cashier/reports` |
| Dokter | `/employee-portal/doctor/queue`, `/doctor/rekam-medis`, `/doctor/manajemen-resep`, `/doctor/prescriptions` |
| Groomer | `/employee-portal/groomer/queue`, `/groomer/status`, `/groomer/photos` |
| Admin | `/employee-portal/admin`, `/admin/categories`, `/admin/employees`, `/admin/employees/new`, `/admin/employees/{id}/edit`, `/admin/inventory`, `/admin/inventory/new`, `/admin/inventory/{id}/edit`, `/admin/master-data/grooming/services`, `/admin/master-data/grooming/addons`, `/admin/master-data/hotel`, `/admin/master-data/medical`, `/admin/quota`, `/admin/shifts` |
| SEO | `/robots.txt`, `/sitemap.xml` |

Redirect (302):

| Dari | Ke |
| --- | --- |
| `/employee-portal/doctor` | `/employee-portal/doctor/queue` |
| `/employee-portal/groomer` | `/employee-portal/groomer/queue` |
| `/employee-portal/groomer/live-status` | `/employee-portal/groomer/status` |
| `/employee-portal/admin/master-data/grooming` | `/employee-portal/admin/master-data/grooming/services` |

## Catatan Arsitektur Frontend

- **Nama halaman Inertia** mengikuti path file, mis. controller `Inertia.Render("ClientPortal/Dashboard")` → `src/React/src/Pages/ClientPortal/Dashboard.tsx`, dan `"EmployeePortal/cashier/pos/page"` → `Pages/EmployeePortal/cashier/pos/page.tsx`.
- **Shim Next.js**:
  - `@/lib/link` → `Link` berbasis Inertia (link eksternal/`#anchor` memakai `<a>` biasa).
  - `@/lib/navigation` → `useRouter`, `usePathname`, `useSearchParams` berbasis Inertia.
- **Tema ganda**: palet pelanggan ada di `:root` (`App.css`). Tema portal pegawai di-scope ke class `.employee-portal-theme` pada `<html>` (di-set server-side oleh `App.cshtml` berdasarkan path) agar tidak bentrok.
- **Komponen UI terpisah**: portal pelanggan memakai `@/components/ui/*` (gaya `base-mira`), portal pegawai memakai `@/admin-ui/*` (gaya `base-nova`). `components.json` mendeskripsikan gaya pelanggan; komponen admin dikelola manual.
- **Judul tab** portal pegawai diatur oleh `useEmployeePortalChrome` (`src/React/src/lib/employee-portal-theme.ts`).

## Asal-usul & Folder Legacy

Folder `k4petcare-client/` dan `k4petcare-admin/` adalah aplikasi Next.js asli yang sudah di-porting ke `src/React`. Keduanya **di-`.gitignore`** dan tidak ikut repository. Kalau IDE masih mencoba fetch remote lamanya, hapus git metadata-nya:

```sh
rm -rf k4petcare-client/.git k4petcare-admin/.git
```

## Troubleshooting

| Masalah | Solusi |
| --- | --- |
| `dotnet: command not found` | Tambahkan `$HOME/.dotnet` ke `PATH` |
| Halaman blank / aset 404 | Pastikan `npm run dev` berjalan, atau jalankan `npm run build` |
| `npm` error `ENOENT package.json` | Jalankan dari `src/React` |
| Port 5173 dipakai | Hentikan proses lain atau ubah `server.port` di `vite.config.ts` |
| `hot` tertinggal setelah dev | File `src/Web/wwwroot/hot` dihapus otomatis saat Vite shutdown; hapus manual jika perlu |
| `Repository not found` dari folder Next | Lihat bagian *Folder Legacy* di atas |
| Form gagal dengan `HTTP 409` / pesan halaman kedaluwarsa | Refresh halaman agar cookie `XSRF-TOKEN` terisi, lalu coba lagi |
| Unggah R2 gagal / error validasi avatar-foto | Periksa variabel `R2_*` di `.env` root project, izin API Token R2 (Object Read & Write), dan `R2_PUBLIC_URL`; lalu restart backend |
| Email reset tidak terkirim | Periksa `SMTP_*` di `.env`, pastikan memakai SMTP key Brevo (bukan API key) dan `SMTP_FROM_EMAIL` sudah verified; uji dengan `test-email` |
| Kode reset selalu tidak valid | Kode berlaku 10 menit dan disimpan di memory cache; minta kode baru setelah backend restart |

## Lisensi

Proyek privat/internal K4PetCare. Tidak untuk didistribusikan tanpa izin.
