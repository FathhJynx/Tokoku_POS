import {
  type AuditEntry,
  type CartItem,
  type DashboardMetric,
  type HeldOrder,
  type InventoryItem,
  type MockUserAccount,
  type Product,
  type PurchaseOrder,
  type RoleOption,
  type ShiftSession,
  type UserProfile
} from "@/types";

export const roleOptions: RoleOption[] = [
  { id: "cashier", label: "Kasir", description: "Layanan cepat untuk transaksi harian toko kelontong." },
  { id: "manager", label: "Manager", description: "Pemantauan stok rak, approval, dan kontrol shift toko." },
  { id: "admin", label: "Admin", description: "Kontrol global multi-cabang, audit, dan hak akses." }
];

export const mockUsers: Record<string, UserProfile> = {
  cashier: { id: "U-201", name: "Rani Salsabila", role: "cashier", branch: "Toko Melati - Bandung Dago", logoUrl: "/logo.png" },
  manager: { id: "U-044", name: "Dimas Pratama", role: "manager", branch: "Toko Melati - Bandung Dago", logoUrl: "/logo.png" },
  admin: { id: "U-001", name: "Nadia Aulia", role: "admin", branch: "HQ Pusat", logoUrl: "/logo.png" }
};

export const mockAccounts: MockUserAccount[] = [
  {
    username: "rani.kasir",
    password: "Kasir123!",
    profile: mockUsers.cashier
  },
  {
    username: "dimas.manager",
    password: "Manager123!",
    profile: mockUsers.manager
  },
  {
    username: "nadia.admin",
    password: "Admin123!",
    profile: mockUsers.admin
  }
];

export const products: Product[] = [
  { id: "P-1001", sku: "SKU-1001", name: "Minyak Goreng 1L", category: "Sembako", price: 19500, stock: 124, barcode: "899100100001" },
  { id: "P-1002", sku: "SKU-1002", name: "Beras Ramos 5kg", category: "Sembako", price: 74500, stock: 18, barcode: "899100100002" },
  { id: "P-1003", sku: "SKU-1003", name: "Mi Instan Goreng", category: "Makanan Instan", price: 3500, stock: 9, barcode: "899100100003" },
  { id: "P-1004", sku: "SKU-1004", name: "Gula Pasir 1kg", category: "Sembako", price: 18200, stock: 56, barcode: "899100100004" },
  { id: "P-1005", sku: "SKU-1005", name: "Sabun Cuci Piring", category: "Kebutuhan Rumah", price: 12800, stock: 7, barcode: "899100100005" }
];

export const initialCart: CartItem[] = [
  { ...products[0], quantity: 2, note: "Promo bundling minyak" },
  { ...products[2], quantity: 1 }
];

export const heldOrders: HeldOrder[] = [
  { id: "H-301", customerLabel: "Belanja Grosir Pak Hadi", items: [{ ...products[1], quantity: 2 }], heldAt: "14:08" },
  { id: "H-302", customerLabel: "Pesanan Antar RT 03", items: [{ ...products[4], quantity: 1 }, { ...products[3], quantity: 1 }], heldAt: "14:11" }
];

export const shiftSession: ShiftSession = {
  id: "SHIFT-1",
  cashierName: "Rani Salsabila",
  openedAt: "08:00",
  openingCash: 1500000,
  expectedClosingCash: 4825000,
  status: "open"
};

export const dashboardMetrics: DashboardMetric[] = [
  { label: "Penjualan Hari Ini", value: "Rp21,8 jt", delta: "+8,1% vs kemarin", tone: "positive" },
  { label: "Transaksi Shift Aktif", value: "243", delta: "Belanja sore ramai", tone: "neutral" },
  { label: "Item Kritis", value: "11 SKU", delta: "Restok sebelum akhir pekan", tone: "warning" }
];

export const inventoryItems: InventoryItem[] = [
  { id: "I-1", name: "Minyak Goreng Pouch 2L", sku: "INV-9201", branch: "Toko Melati - Bandung Dago", currentStock: 28, minimumStock: 40, lastUpdated: "10 menit lalu", level: "menipis" },
  { id: "I-2", name: "Telur Ayam 1 Tray", sku: "INV-9202", branch: "Toko Melati - Bandung Dago", currentStock: 8, minimumStock: 18, lastUpdated: "5 menit lalu", level: "kritis" },
  { id: "I-3", name: "Gula Pasir 1kg", sku: "INV-9203", branch: "Toko Melati - Bandung Dago", currentStock: 52, minimumStock: 25, lastUpdated: "18 menit lalu", level: "aman" },
  { id: "I-4", name: "Gas LPG 3kg", sku: "INV-9204", branch: "Toko Melati - Bandung Dago", currentStock: 12, minimumStock: 24, lastUpdated: "7 menit lalu", level: "kritis" }
];

export const purchaseOrders: PurchaseOrder[] = [
  { id: "PO-4401", supplier: "PT Distributor Sembako Jaya", branch: "Toko Melati - Bandung Dago", itemCount: 8, total: 7600000, status: "draft", createdAt: "Hari ini, 09:10" },
  { id: "PO-4400", supplier: "CV Grosir Harapan", branch: "Toko Melati - Bandung Dago", itemCount: 5, total: 4200000, status: "menunggu", createdAt: "Kemarin, 16:24" },
  { id: "PO-4397", supplier: "PT Pangan Nusantara", branch: "Toko Melati - Bandung Dago", itemCount: 3, total: 2100000, status: "disetujui", createdAt: "15 Apr 2026, 11:41" }
];

export const auditEntries: AuditEntry[] = [
  {
    id: "AUD-1",
    actor: "Dimas Pratama",
    role: "Manager",
    action: "Override Void Item",
    module: "POS",
    ipAddress: "10.10.4.18",
    timestamp: "16 Apr 2026, 14:07",
    oldValue: "Minyak Goreng 1L x2",
    newValue: "Minyak Goreng 1L x1"
  },
  {
    id: "AUD-2",
    actor: "Nadia Aulia",
    role: "Super Admin",
    action: "Ubah Harga",
    module: "Inventaris",
    ipAddress: "10.10.1.5",
    timestamp: "16 Apr 2026, 09:16",
    oldValue: "Gula Pasir 1kg = 17500",
    newValue: "Gula Pasir 1kg = 18200"
  },
  {
    id: "AUD-3",
    actor: "Dimas Pratama",
    role: "Manager",
    action: "Penyesuaian Stok",
    module: "Stock Opname",
    ipAddress: "10.10.4.18",
    timestamp: "15 Apr 2026, 20:12",
    oldValue: "Gas LPG 3kg = 16",
    newValue: "Gas LPG 3kg = 12"
  }
];
