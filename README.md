# 🏪 TokoKu POS - Smart Inventory & Cashier System

![TokoKu Header](https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=1200)

**TokoKu** adalah sistem Point of Sale (POS) modern berbasis web yang dirancang untuk efisiensi operasional toko retail, manajemen inventaris yang cerdas, dan audit keuangan yang presisi. Dibangun dengan teknologi terbaru untuk performa maksimal dan antarmuka premium.

---

## ✨ Fitur Unggulan

### 🛒 Terminal Kasir & Audit Keuangan
- **Real-time Checkout**: Proses transaksi tunai, QRIS, dan transfer dengan antarmuka yang intuitif.
- **Audit Laci Kas**: Pelacakan saldo kas laci secara *real-time* (Modal + Penjualan - Pengeluaran).
- **Manajemen Shift**: Sistem buka/tutup shift yang ketat untuk mencegah selisih kas.
- **Peringatan Kembalian**: Peringatan otomatis jika saldo tunai di laci tidak cukup untuk memberikan kembalian.
- **Kas Masuk/Keluar**: Catat pengadaan uang kecil (top-up) atau pengeluaran operasional (petty cash) langsung dari terminal.

### 📦 Manajemen Inventaris & Pengadaan (PO)
- **Purchase Order (PO)**: Sistem pengadaan barang ke supplier dengan dukungan status **Selesai** atau **Parsial**.
- **Auto-Restock Logic**: Stok barang otomatis bertambah setelah konfirmasi penerimaan barang dari supplier.
- **Audit Stok & Log**: Riwayat lengkap setiap pergerakan barang (penjualan, restock, penyesuaian).
- **Stok Kritis**: Notifikasi otomatis untuk produk yang ketersediaannya di bawah ambang batas minimal.

### 🤖 Asisten AI Terintegrasi
- **PosAiChat**: Asisten cerdas yang terintegrasi langsung di dashboard untuk membantu kasir atau manager menjawab pertanyaan seputar operasional atau data toko secara instan.

### 📊 Dashboard & Pengaturan
- **Analitik Penjualan**: Visualisasi data performa toko dan ringkasan transaksi harian.
- **Manajemen Supplier**: Basis data distributor lengkap dengan kontak person.
- **Role-Based Access Control (RBAC)**: Pembatasan fitur berdasarkan peran (Admin, Manager, Kasir).

---

## 🛠️ Stack Teknologi

- **Frontend**: [Next.js 15+](https://nextjs.org/) (App Router), [React](https://reactjs.org/)
- **Bahasa**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) + [Shadcn UI](https://ui.shadcn.com/)
- **Database**: [MySQL](https://www.mysql.com/)
- **ORM**: [Prisma](https://www.prisma.io/)
- **Icons**: [Lucide React](https://lucide.dev/)

---

## 🚀 Instalasi & Persiapan

### 1. Kloning Repositori
```bash
git clone https://github.com/username/tokoku-pos.git
cd tokoku-pos
```

### 2. Instalasi Dependensi
```bash
npm install
```

### 3. Konfigurasi Environment
Buat file `.env` di direktori akar dan sesuaikan konfigurasinya:
```env
DATABASE_URL="mysql://user:password@localhost:3306/tokoku"
NEXTAUTH_SECRET="your-secret-key"
```

### 4. Persiapan Database
Sinkronkan skema Prisma ke database MySQL Anda:
```bash
npx prisma db push
npx prisma generate
```

### 5. Jalankan Aplikasi
```bash
npm run dev
```
Aplikasi akan berjalan di [http://localhost:3000](http://localhost:3000).

---

## 📁 Struktur Direktori Utama

- `app/` - Rute aplikasi (Next.js App Router)
- `components/` - Komponen UI yang dapat digunakan kembali (UI & Domain)
- `services/` - Logika bisnis dan integrasi database (Server-side)
- `prisma/` - Skema database dan migrasi
- `lib/` - Utility functions dan konfigurasi akses (RBAC)
- `public/` - Aset statis dan upload logo

---

## 🛡️ Keamanan & Audit
Sistem ini menyimpan log setiap aktivitas penting dalam `audit_log` untuk memasikan transparansi operasional, mulai dari perubahan stok hingga modifikasi pengaturan toko oleh Manager/Admin.

---

Dibuat dengan ❤️ oleh Tim Pengembang TokoKu.
