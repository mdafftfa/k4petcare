# Daftar Diagram K4PetCare

Folder ini berisi seluruh diagram yang ada pada:

- `LAPORAN_SPPA_3124510006_Muhammad Daffa.docx`
- `PPT_SPPA_3124510006_Muhammad Daffa.pptx`

Seluruh diagram yang sama muncul di kedua dokumen. Sebagian besar file PNG di folder ini diambil dari media PPTX karena resolusinya sama atau lebih tinggi dibanding versi laporan dan tidak diubah atau dikompres ulang.

Diagram `01-desain-arsitektur-sistem.png` telah diperbarui agar sesuai dengan arsitektur terbaru: **Webapp** di luar kotak VPS dengan **GHCR** di dalamnya, berisi satu Docker image ASP.NET Core / .NET 10 + Inertia.js + React 19 (Vite) yang di-pull oleh Docker Compose, dengan Neon PostgreSQL dan Cloudflare R2. Diagram menggunakan logo resmi masing-masing teknologi. Sumber editable tersedia di `01-desain-arsitektur-sistem.drawio` dengan seluruh logo sudah tertanam di dalam file.

Diagram 03, 07, 08, dan 09 telah diperbarui: nama aktor sebelumnya diganti menjadi **Admin**. Karena itu, file 03 dan 09 juga diganti namanya menjadi `03-use-case-admin.png` dan `09-dfd-level-2-admin.png`. Perubahan yang sama sudah diterapkan pada gambar di dalam laporan dan slide PPT.

| No | File | Diagram | Bagian di Laporan | Slide PPT |
|----|------|---------|-------------------|-----------|
| 01 | `01-desain-arsitektur-sistem.png` | Desain Arsitektur Sistem | Desain Sistem → Desain Arsitektur Sistem | 7 |
| 02 | `02-use-case-pelanggan.png` | Use Case Diagram Aktor Pelanggan | Use Case Diagram → Aktor Pelanggan | 8 |
| 03 | `03-use-case-admin.png` | Use Case Diagram Aktor Admin | Use Case Diagram → Aktor Admin | 12 |
| 04 | `04-use-case-kasir.png` | Use Case Diagram Aktor Kasir | Use Case Diagram → Aktor Kasir | 9 |
| 05 | `05-use-case-dokter-hewan.png` | Use Case Diagram Aktor Dokter Hewan | Use Case Diagram → Aktor Dokter Hewan | 10 |
| 06 | `06-use-case-groomer.png` | Use Case Diagram Aktor Groomer | Use Case Diagram → Aktor Groomer | 11 |
| 07 | `07-dfd-level-0.png` | Data Flow Diagram Level 0 | Data Flow Diagram → Data Flow Diagram Level 0 | 14 |
| 08 | `08-dfd-level-1.png` | Data Flow Diagram Level 1 | Data Flow Diagram → Data Flow Diagram Level 1 | 15 |
| 09 | `09-dfd-level-2-admin.png` | DFD Level 2 Proses 2.1–2.3 (Admin) | Data Flow Diagram → Data Flow Diagram Level 2 | 16 |
| 10 | `10-dfd-level-2-pelanggan-kasir.png` | DFD Level 2 Proses 3.1–3.3 (Pelanggan & Kasir) | Data Flow Diagram → Data Flow Diagram Level 2 | 17 |
| 11 | `11-dfd-level-2-dokter-hewan.png` | DFD Level 2 Proses 4.1–4.3 (Dokter Hewan) | Data Flow Diagram → Data Flow Diagram Level 2 | 18 |
| 12 | `12-entity-relationship-diagram-erd.png` | Entity Relationship Diagram (ERD) | Entity Relationship Diagram (ERD) | 13 |

Catatan:
- Logo PENS pada laporan bukan diagram sehingga tidak dimasukkan.
- Bagian "Mockup Aplikasi" pada laporan dan slide "HALAMAN LOGIN" pada PPT tidak memiliki gambar yang tertanam di dalam file.
