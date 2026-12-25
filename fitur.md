# Spesifikasi Fitur Baru Alorent (`fitur.md`)

Dokumen ini merangkum seluruh kebutuhan fitur, perubahan skema database, endpoint backend, dan pembaruan UI/UX hasil sesi diskusi sebelum implementasi.

---

## 1. Branding & Visual System (Seluruh Halaman)

### 1.1 Penggantian Logo
- **Sumber aset:** `assets\images\Logo -20261223T110015Z-1-001\Logo\1 (1).png`
- **Target publik:** Disalin ke `public/images/logo/alorent-logo.png` agar dapat diakses oleh frontend dan template cetak invoice.
- **Lokasi tampil:** Header utama (`PortalLayout`), sidebar admin (`AdminLayout`), panel kiri halaman auth (`PortalAuthShell`), footer, dan kop invoice.

### 1.2 Efek Subtle Glossy & Modern Surface
- Diterapkan konsisten di seluruh halaman (termasuk mode gelap `html.dark`) tanpa menghilangkan keterbacaan:
  - Sticky header menggunakan translucent surface + `backdrop-blur-md` dan border hairline.
  - Card & panel menggunakan elevated surface (`border`, subtle top inner highlight `inset 0 1px 0 rgba(255,255,255,0.6)`, dan shadow halus yang bersih).
  - Tombol utama memiliki subtle sheen/hover elevation yang tetap menjaga kontras WCAG AA (`>= 4.5:1`).

### 1.3 Card Katalog (`EquipmentCard`)
- Sudut card dibuat lebih lembut (`rounded-2xl`), foto produk memiliki area bersih di bagian atas.
- **Interaksi klik:** Seluruh area card (gambar, kategori, nama, harga) mengarah ke halaman detail `/items/{slug}`.
- **1 Tombol Aksi:** Bagian bawah card hanya menampilkan **1 tombol penuh `Add to Cart`** (menggantikan tombol ganda `Detail` + `Keranjang`).
- **Badge Promo:** Menampilkan badge `NEW` dan/atau `DISKON X%` beserta harga coret di samping harga promo bila aktif.

---

## 2. Panel Promosi (Admin & Portal Publik)

Admin dapat mengatur promosi tampilan **Beranda** dan **Katalog Alat** dari menu baru `/admin/promotions`:

### 2.1 Manajemen Hero / Banner Slide
- **Tabel baru `promotions`:**
  - `id`, `title`, `subtitle`, `placement` (`beranda` | `catalog` | `both`)
  - `media_type` (`image` | `video`), `media_path`
  - `cta_label`, `cta_url`
  - `sort_order`, `is_active`, `starts_at`, `ends_at`, `timestamps`
- Admin bisa **tambah, ubah, urutkan, aktif/nonaktifkan, dan hapus** slide promosi untuk Beranda maupun Katalog Alat.
- Jika belum ada slide custom aktif, Beranda & Katalog tetap fallback ke showcase item unggulan.

### 2.2 Promo Produk (Badge & Harga Coret)
- **Kolom tambahan pada tabel `items`:**
  - `is_new` (`boolean`, default `false`)
  - `discount_percent` (`unsignedTinyInteger`, nullable, `0–90`)
- Harga promo harian dihitung otomatis: `daily_price * (100 - discount_percent) / 100` (berlaku juga di kalkulator sewa, keranjang, checkout WA, dan invoice).

---

## 3. Peningkatan Katalog Admin (`/admin`)

### 3.1 Tambah & Kelola Kategori
- Di halaman `/admin` (`Admin/Items`), admin dapat langsung **menambah, mengubah nama, mengatur `sort_order`, dan menghapus kategori** (hapus ditolak jika kategori masih dipakai item).
- **Endpoint:**
  - `POST /admin/categories`
  - `PATCH /admin/categories/{category}`
  - `DELETE /admin/categories/{category}`

### 3.2 Galeri Foto Tambahan di Deskripsi Item
- **Tabel baru `item_images`:**
  - `id`, `item_id` (FK cascade), `image_path`, `caption` (nullable), `sort_order`, `timestamps`
- Di form tambah/edit item admin, tersedia input **Upload Foto Galeri Deskripsi** (multi-file, validasi MIME `image`, max `4MB`/file) + tombol hapus per foto galeri.
- Di halaman publik `/items/{slug}` (`ItemDetail`), foto-foto galeri tampil sebagai grid rapi di bawah teks deskripsi pada tab **Product Detail**.

---

## 4. Dashboard Analytics (`/admin/analytics`)

- **Sumber data:** `RentalInquiry` dengan status `confirmed` dan `completed` (dengan filter rentang waktu: `7 Hari`, `30 Hari`, `Bulan Ini`, `Semua`).
- **Metrik utama:**
  - Total pesanan deal (`confirmed` + `completed`), total unit keluar, dan estimasi total omzet.
  - **Top 10 Unit Paling Sering Disewakan:** Nama unit, kategori, total frekuensi disewa, total hari/qty unit, dan kontribusi omzet (dilengkapi bar visual proporsional).
  - **Distribusi Kategori & Tren Harian:** Ringkasan performa per kategori.

---

## 5. Kalender Penyewaan (`/admin/calendar`)

- **Tampilan:** Kalender bulanan interaktif + panel daftar jadwal harian saat tanggal diklik.
- **Sumber data gabungan:**
  1. Otomatis dari `RentalInquiry` berstatus `contacted`, `confirmed`, dan `completed` yang memiliki `start_date` (tanggal selesai = `start_date + duration_days`).
  2. **Booking Manual / Offline (`rental_schedules`):** Tabel opsional untuk jadwal yang dicatat langsung oleh admin tanpa lewat form WA publik (`customer_name`, `customer_phone`, `item_summary`, `start_date`, `end_date`, `notes`, `status`).
- Admin dapat melihat **siapa yang menyewa, unit apa, dan kapan selesai/return**, serta menandai status atau menambah/menghapus jadwal manual.

---

## 6. Fitur Invoice di Admin (`/admin/inquiries/{inquiry}/invoice`)

- **Kolom tambahan pada `rental_inquiries`:**
  - `invoice_number` (`string`, unique, nullable — digenerate otomatis saat invoice dibuka/dibuat, format `INV-YYYYMMDD-XXXX`)
  - `discount_amount` (`unsignedBigInteger`, default `0`)
  - `dp_amount` (`unsignedBigInteger`, default `0`)
  - `invoice_notes` (`text`, nullable)
- **Kemampuan:**
  - Admin bisa mengisi **Diskon (Rp)**, **DP / Uang Muka (Rp)**, dan catatan invoice dari halaman Riwayat Pesanan WA (`/admin/inquiries`).
  - Halaman cetak **Invoice Print-Ready** (`/admin/inquiries/{inquiry}/invoice`) menampilkan kop logo Alorent, info studio, data penyewa, tabel rincian alat & durasi, subtotal, diskon, DP, **sisa pembayaran**, serta tombol **Cetak / Simpan PDF** (`window.print()` dengan `@media print` bersih).

---

## 7. Urutan Implementasi yang Disarankan

1. **Fase 1 (Fondasi Visual & Aset):** Salin logo baru, update `PortalLayout`, `AdminLayout`, `PortalAuthShell`, efek glossy `app.css`, dan refactor `EquipmentCard` (`rounded-2xl` + 1 tombol `Add to Cart`).
2. **Fase 2 (Skema DB & Katalog Admin):** Migration `promotions`, `item_images`, `rental_schedules`, kolom promo `items`, kolom invoice `rental_inquiries`; CRUD kategori + upload galeri deskripsi di admin & `ItemDetail`.
3. **Fase 3 (Promosi, Analytics, Kalender & Invoice):** Halaman `/admin/promotions`, `/admin/analytics`, `/admin/calendar`, dan `/admin/inquiries/{inquiry}/invoice` beserta integrasi promosi ke `Beranda` & `CatalogHome`.
4. **Fase 4 (Verifikasi):** Feature test backend (`php artisan test`) dan `npm run build`.
