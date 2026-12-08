# K4PetCare

Platform klinik hewan **K4PetCare Kediri**: landing page, portal pelanggan, dan portal pegawai dalam satu aplikasi **ASP.NET Core + Inertia + React (Vite)**.

Aplikasi ini merupakan hasil konsolidasi dua aplikasi Next.js (`k4petcare-client` dan `k4petcare-admin`) menjadi satu codebase frontend di `src/React`, dilayani oleh host ASP.NET Core di `src/Web`.

> Status: prototipe frontend. Sebagian besar data (profil, hewan, transaksi, inventaris, dsb.) masih memakai data demo di `localStorage`/mock. Integrasi API bersifat opsional lewat `apiClient`.

## Fitur

- **Landing page** — hero, layanan, live tracking, katalog produk, footer.
- **Portal pelanggan** — dashboard, hewan, toko, detail produk, checkout (alamat, pembayaran, status), pesanan, pengaturan, reservasi (wizard), live tracking (grooming, medis, boarding, selesai), serta halaman auth.
- **Portal pegawai** — login, profil, dan area per peran:
  - **Kasir** — POS, verifikasi Midtrans, riwayat transaksi, laporan keuangan
  - **Dokter** — antrean pasien, rekam medis, manajemen resep
  - **Groomer** — papan kanban, live status, foto before–after
  - **Super Admin** — dashboard, kategori, pegawai, inventaris, master data (grooming, hotel, medical), kuota, shift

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
│   │   ├── Controllers/    # PagesController, EmployeePortalController, SeoController, HomeController
│   │   ├── Middleware/     # CSRF, exception, shared Inertia props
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
│           ├── lib/            # shim Link/useRouter, tema, mock data, api client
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
dotnet publish src/Web/K4PetCare.Web.csproj -c Release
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

Frontend memakai variabel environment Vite (prefix `VITE_`). Buat `src/React/.env.local`:

```dotenv
# Base URL API opsional. Kosong = same-origin.
VITE_K4_API_URL=https://api.example.com
```

Dipakai oleh `src/React/src/lib/api-client.ts`. File `.env*` sudah di-`.gitignore`.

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
| Super Admin | `/employee-portal/superadmin`, `/superadmin/categories`, `/superadmin/employees`, `/superadmin/employees/new`, `/superadmin/employees/{id}/edit`, `/superadmin/inventory`, `/superadmin/inventory/new`, `/superadmin/inventory/{id}/edit`, `/superadmin/master-data/grooming/services`, `/superadmin/master-data/grooming/addons`, `/superadmin/master-data/hotel`, `/superadmin/master-data/medical`, `/superadmin/quota`, `/superadmin/shifts` |
| SEO | `/robots.txt`, `/sitemap.xml` |

Redirect (302):

| Dari | Ke |
| --- | --- |
| `/employee-portal/doctor` | `/employee-portal/doctor/queue` |
| `/employee-portal/groomer` | `/employee-portal/groomer/queue` |
| `/employee-portal/groomer/live-status` | `/employee-portal/groomer/status` |
| `/employee-portal/superadmin/master-data/grooming` | `/employee-portal/superadmin/master-data/grooming/services` |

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

## Lisensi

Proyek privat/internal K4PetCare. Tidak untuk didistribusikan tanpa izin.
