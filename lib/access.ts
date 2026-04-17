import type { Route } from "next";
import { type UserRole } from "@/lib/types";

export const roleRouteAccess: Record<UserRole, Route[]> = {
  cashier: ["/kasir", "/inventaris"],
  manager: ["/manager", "/inventaris", "/purchase-orders", "/suppliers", "/kasir", "/produk"],
  admin: ["/audit", "/pengaturan", "/suppliers", "/kasir", "/produk", "/purchase-orders"]
};

export const defaultRouteByRole: Record<UserRole, Route> = {
  cashier: "/kasir",
  manager: "/manager",
  admin: "/pengaturan"
};

export function canAccessPath(role: UserRole, pathname: string) {
  return roleRouteAccess[role].some((route) => pathname === route || pathname.startsWith(`${route}/`));
}
