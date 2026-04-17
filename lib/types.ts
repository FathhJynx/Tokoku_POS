export type UserRole = "admin" | "manager" | "cashier";
export type InventoryLevel = "aman" | "menipis" | "kritis";

export interface RoleOption {
  id: UserRole;
  label: string;
  description: string;
}

export interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  branch: string;
  storeId?: number;
  logoUrl?: string;
}

export interface MockUserAccount {
  username: string;
  password: string;
  profile: UserProfile;
}

export interface ShiftSession {
  id: string;
  cashierName: string;
  openedAt: string;
  openingCash: number;
  expectedClosingCash: number;
  status: "closed" | "open";
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  barcode: string;
}

export interface CartItem extends Product {
  quantity: number;
  note?: string;
}

export interface HeldOrder {
  id: string;
  customerLabel: string;
  items: CartItem[];
  heldAt: string;
}

export interface DashboardMetric {
  label: string;
  value: string;
  delta: string;
  tone: "neutral" | "positive" | "warning";
}

export interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  branch: string;
  currentStock: number;
  minimumStock: number;
  lastUpdated: string;
  level: InventoryLevel;
}

export interface PurchaseOrder {
  id: string;
  supplier: string;
  branch: string;
  itemCount: number;
  total: number;
  status: "draft" | "menunggu" | "disetujui";
  createdAt: string;
}

export interface AuditEntry {
  id: string;
  actor: string;
  role: string;
  action: string;
  module: string;
  ipAddress: string;
  timestamp: string;
  oldValue: string;
  newValue: string;
}
