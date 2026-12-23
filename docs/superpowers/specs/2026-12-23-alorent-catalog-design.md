# Alorent Rental Catalog Website — Design Document

**Date:** 2026-12-23  
**Domain:** `alorent.store` (Hostinger Shared Hosting)  
**Reference:** `https://bsmrental.com/portal/catalog`  
**Status:** Draft (Pending Builder Check & User Approval)

---

## 1. Intent & Why

Alorent (`@alorentcamera`) is a camera and production equipment rental startup that needs an online catalog website (`alorent.store`) where prospective customers (photographers, videographers, content creators, event crews) can browse available rental units, check daily rates, calculate rental costs based on duration (in days), and submit their rental request directly to the admin's **WhatsApp Business** number with a clean, pre-formatted order message.

Instead of building a heavy e-commerce checkout with payment gateways from day one, redirecting checkout to WhatsApp Business keeps operations fast, personal, and zero-fee—while still recording every inquiry in a database so the admin never loses track of incoming requests.

---

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
- **Public Rental Catalog:** Clean, searchable, category-filterable catalog inspired by BSM Rental's portal, displaying item photos, specifications/included accessories, daily pricing (IDR), and availability status.
- **Rental Duration & Cost Calculator:** Customers can choose the number of rental days (or start/end dates that compute days) and item quantities, seeing an instant estimated total.
- **Multi-Item Cart & WhatsApp Checkout:** Customers can add one or more items to a rental cart, enter basic contact details (name, WhatsApp number, notes), and click **"Pesan via WhatsApp"**. The backend persists the inquiry to MySQL and returns a pre-filled `https://wa.me/<admin_number>?text=...` URL containing the formatted item list, duration in days, estimated total, and customer info.
- **Admin Panel:** Authenticated dashboard for the admin to manage categories, rental items (CRUD + image upload + availability toggle), view incoming rental inquiries/history, and configure the target WhatsApp Business number.
- **Hostinger Shared Hosting Compatibility:** Runs smoothly on standard Hostinger shared hosting (PHP + MySQL + pre-built static Vite assets) with no external Node.js/Rust daemon required.

### Non-Goals
- Online payment gateway integration (Midtrans, Xendit, credit cards) — payments and deposits are handled manually via WhatsApp.
- Automated background WhatsApp messaging via paid Meta WhatsApp Business API — client-side `wa.me` redirect is used.
- Complex multi-branch real-time calendar conflict locking — MVP uses availability flags/stock counts; date-based conflict booking can be added in a future phase.
- Mandatory customer registration/login — customers must be able to browse and order as guests.

### Anti-Goals
- Requiring a separate Node.js or Rust server that cannot run on the user's existing Hostinger shared hosting plan.
- Blocking checkout behind user account creation.
- Sending users to WhatsApp without saving the inquiry first (if a user closes WhatsApp before hitting send, the admin should still have the inquiry record if needed, or at least the user gets a copyable fallback).

---

## 3. Constraints

- **Hosting Environment:** Hostinger shared web hosting (`alorent.store`), supporting PHP (8.2+) and MySQL, serving from `public_html`. No persistent Node.js process in production; frontend assets must be compiled locally via `npm run build` (`public/build/`) and uploaded alongside the Laravel app.
- **Existing Brand Asset:** Must use the existing logo at `assets/images/logo_alorent.png`.
- **Security & Validation:**
  - Server-side input validation on all endpoints (Laravel Form Requests).
  - Admin panel protected by Laravel session authentication.
  - CSRF protection on all state-changing requests.
  - Uploaded product images validated by file type and max size.
  - Configuration (DB credentials, app key, default WA number) stored in `.env`, never hardcoded.

---

## 4. Approaches Considered

1. **Approach A — Laravel + Blade + Tailwind CSS + Alpine.js**
   - *Trade-off:* Fastest to build and simplest to deploy (no JS build complexity beyond basic Tailwind), but lacks the smooth SPA-like React feel.
2. **Approach B (Selected) — Laravel + Inertia.js + React + Tailwind CSS + MySQL**
   - *Trade-off:* Delivers a modern, interactive React UI (matching the BSM Rental portal feel and the user's preference for React) while keeping a single Laravel monolith that runs natively on Hostinger shared hosting without a separate API or Node.js server. Requires running `npm run build` before deploying static assets.
3. **Approach C — Laravel REST API + Separate React SPA**
   - *Trade-off:* Overkill for MVP; introduces CORS, token auth overhead, and two separate deployments.

---

## 5. System Architecture & Functional Design

### Tech Stack
- **Backend:** Laravel (PHP 8.2+), MySQL
- **Frontend:** React 18+ via Inertia.js, Tailwind CSS, Vite
- **Architecture:** Clean separation between Presentation (React/Inertia pages & components), Application/Business Logic (Laravel Controllers, FormRequests, Services such as `WhatsAppMessageFormatter`), and Data Access (Eloquent Models & Migrations).

### Database Schema (MySQL)
1. `categories`: `id`, `name`, `slug` (unique), `sort_order`, `timestamps`
2. `items`: `id`, `category_id` (FK), `item_code` (nullable string, e.g., `ALRINV002`), `name`, `slug` (unique), `unit` (string, e.g., `Pcs`, `Set`, `Pack`, default `Pcs`), `description` (nullable text), `specifications` (nullable text/JSON), `daily_price` (unsigned integer/bigInteger, IDR), `stock_qty` (unsigned integer, default 1), `is_available` (boolean, default true), `image_path` (nullable string), `timestamps`
3. `rental_inquiries`: `id`, `inquiry_code` (unique string, e.g., `ALR-20261223-XXXX`), `customer_name`, `customer_phone`, `start_date` (nullable date), `duration_days` (unsigned integer), `notes` (nullable text), `estimated_total` (unsigned bigInteger), `status` (enum/string: `pending`, `contacted`, `confirmed`, `completed`, `cancelled`), `timestamps`
4. `rental_inquiry_items`: `id`, `rental_inquiry_id` (FK), `item_id` (FK nullable on delete set null), `item_name_snapshot`, `daily_price_snapshot`, `quantity`, `subtotal`
5. `settings`: `id`, `key` (unique), `value` (text) — stores `whatsapp_number` (e.g., `62812...`), `business_name`, etc.
6. `users`: Standard Laravel admin user table.

### Public User Flows
- **Catalog Page (`/`):**
  - Header with `logo_alorent.png`, search input, and Cart button with item count badge.
  - Category filter tabs/pills ("Semua" + dynamic categories).
  - Responsive item grid: photo, category label, item name, daily price (`Rp X / hari`), availability badge (`Tersedia` / `Sedang Disewa`), and actions ("Detail" / "+ Keranjang").
- **Item Detail Page (`/items/{slug}`):**
  - Full photo, description, specifications/kelengkapan list, daily rate, stock/availability status.
  - Quantity & rental duration (days) selector with live subtotal preview.
  - "Tambah ke Keranjang" button.
- **Rental Cart & Checkout (Slide-over Drawer or `/checkout`):**
  - Shows added items, quantity controls, shared or per-inquiry rental duration (`duration_days`, plus optional `start_date`), and live estimated total.
  - Customer form: `Nama Lengkap`, `Nomor WhatsApp`, `Tanggal Mulai Sewa (opsional)`, `Catatan (opsional)`.
  - Submit (`POST /inquiries`):
    1. Validates input and recalculates total server-side from DB prices (never trusts client-submitted prices).
    2. Saves `rental_inquiries` + `rental_inquiry_items`.
    3. Builds formatted WhatsApp message:
       ```text
       Halo Admin Alorent, saya ingin melakukan pemesanan sewa:
       Kode: ALR-XXXXXXXX
       Nama: [Nama]
       No. WA: [No WA]
       Durasi Sewa: [X] hari (Mulai: [Tanggal / fleksibel])

       Daftar Barang:
       - [Nama Barang] x[Qty] (Rp [Harga]/hari) = Rp [Subtotal]
       ...

       Estimasi Total: Rp [Total]
       Catatan: [Catatan]
       ```
    4. Returns the `wa.me` URL and displays a confirmation state with a direct "Buka WhatsApp" button (auto-opened or clickable) plus a "Salin Format Pesan" fallback button.

### Admin Panel (`/admin/...`)
- Protected by authentication (`/login` for admin only; registration disabled in production or seeded via Artisan/seeder).
- **Dashboard:** Quick stats (total items, available items, total inquiries, recent inquiries).
- **Categories:** List, create, edit, delete.
- **Items:** List with search/filter, create/edit with image upload, toggle `is_available`, delete.
- **Inquiries:** Table of submitted rental inquiries, detail modal/page, status update (`pending` → `contacted` → `confirmed` → `completed` / `cancelled`), and quick button to chat customer on WA.
- **Settings:** Edit target WhatsApp Business number (normalized to `62...` format) and business info.

---

## 6. What's Left to the Builder

- Visual design system (colors harmonizing with `logo_alorent.png`, typography, spacing, empty states, loading states).
- Exact Laravel starter configuration (Laravel 11/12 + Breeze Inertia React or clean Inertia + Vite setup) matching PHP 8.2+.
- - Hostinger shared hosting deployment guide (`README.md`) covering `public_html` setup, `.env` configuration, database migration/seeding (including initial catalog seeder from `docs/ALORENT - EQUIPMENT LIST.xlsx`), and storage/image serving on shared hosting.
- Automated feature tests covering catalog listing, inquiry creation + server-side total calculation, WhatsApp URL formatting, and admin authentication/CRUD.
