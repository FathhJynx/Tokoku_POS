import type { Route } from "next";
import { type UserRole } from "@/lib/types";

export const roleRouteAccess: Record<UserRole, Route[]> = {
  cashier: ["/kasir", "/inventaris", "/stock-opname"],
  manager: ["/manager", "/inventaris", "/purchase-orders", "/suppliers", "/produk", "/stock-opname", "/audit"],
  admin: ["/audit", "/pengaturan", "/suppliers", "/produk", "/purchase-orders"]
};

export const defaultRouteByRole: Record<UserRole, Route> = {
  cashier: "/kasir",
  manager: "/manager",
  admin: "/pengaturan"
};

export function canAccessPath(role: UserRole, pathname: string) {
  return roleRouteAccess[role].some((route) => pathname === route || pathname.startsWith(`${route}/`));
}
