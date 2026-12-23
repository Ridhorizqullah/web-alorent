# Alorent — Camera & Production Equipment Rental Portal

Website katalog sewa peralatan kamera & produksi (`alorent.store`) berbasis **Laravel + Inertia.js + React + Tailwind CSS + MySQL**, dengan alur checkout langsung ke **WhatsApp Business Admin**.

## Fitur Utama
- **Katalog Publik (`/catalog`):** Pencarian unit, filter kategori, pengurutan harga, status ketersediaan real-time, dan foto produk asli.
- **Detail Unit & Kalkulator Sewa (`/items/{slug}`):** Spesifikasi teknis, kalkulator jumlah unit × durasi hari, dan tombol `+ Tambah ke Keranjang` / `Sewa Langsung via WhatsApp`.
- **Keranjang & Checkout WhatsApp (`/checkout`):** Menyimpan permintaan sewa ke database (`rental_inquiries`) terlebih dahulu, lalu mengarahkan ke `https://wa.me/<nomor_admin>?text=...` dengan format pesanan lengkap (daftar alat, jumlah, durasi hari, estimasi total, data penyewa).
- **Panel Admin (`/admin`):** Kelola katalog alat (tambah, edit, hapus, upload foto, toggle `Tersedia`/`Disewa`), pantau riwayat pesanan WA, dan atur nomor WhatsApp Business tujuan.

---

## Instalasi Lokal (Development)

1. **Install dependency PHP & JavaScript:**
   ```bash
   composer install
   npm install
   ```
2. **Salin dan atur `.env`:**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```
   Atur `DB_CONNECTION=mysql` (atau `sqlite` untuk lokal cepat), `DB_DATABASE`, `DB_USERNAME`, dan `DB_PASSWORD`.
3. **Migrasi & Seed data katalog dari Excel (`docs/equipment_seed.json`):**
   ```bash
   php artisan migrate --seed
   ```
   Akun admin default hasil seed:
   - Email: `admin@alorent.store`
   - Password: `alorent123` *(segera ganti di panel admin/database saat produksi)*
4. **Build aset frontend & jalankan server:**
   ```bash
   npm run build
   php artisan serve
   ```

---

## Deploy ke Shared Hosting Hostinger (`alorent.store`)

1. Jalankan `npm run build` di komputer lokal hingga folder `public/build/` terbentuk.
2. Upload seluruh proyek (kecuali `node_modules/` dan `.git/`) ke folder proyek di Hostinger, lalu arahkan document root / isi `public_html` ke folder `public/` (atau salin isi `public/` ke `public_html/` dan sesuaikan path `vendor/autoload.php` serta `bootstrap/app.php` di `public_html/index.php`).
3. Buat database **MySQL** di hPanel Hostinger, isi kredensialnya di file `.env` pada server (`APP_ENV=production`, `APP_DEBUG=false`, `DB_CONNECTION=mysql`, dll.).
4. Jalankan migrasi & seeder via SSH Hostinger (atau import SQL dari lokal):
   ```bash
   php artisan migrate --seed --force
   php artisan config:cache
   php artisan route:cache
   ```
5. Login ke `https://alorent.store/login` dan atur nomor WhatsApp Business Anda di tab **Pengaturan WA**.
