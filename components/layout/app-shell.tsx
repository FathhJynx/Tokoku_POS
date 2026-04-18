"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname, useRouter } from "next/navigation";
import { Activity, ClipboardList, LayoutDashboard, ShieldCheck, ShoppingCart, Users2, WifiOff, MapPin, Truck, ClipboardCheck } from "lucide-react";
import * as React from "react";
import { canAccessPath, defaultRouteByRole, roleRouteAccess } from "@/lib/access";
import { useAppState } from "@/components/providers/app-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { PosAiChat } from "@/components/chatbot/pos-ai-chat";
import { Skeleton } from "@/components/ui/skeleton";

const navItems = [
  { href: "/kasir" as Route, label: "Terminal Kasir", icon: ShoppingCart },
  { href: "/manager" as Route, label: "Dashboard Utama", icon: LayoutDashboard },
  { href: "/produk" as Route, label: "Katalog Produk", icon: ClipboardList },
  { href: "/purchase-orders" as Route, label: "Pengayaan Stok", icon: Activity },
  { href: "/suppliers" as Route, label: "Data Supplier", icon: Truck },
  { href: "/stock-opname" as Route, label: "Stock Opname", icon: ClipboardCheck },
  { href: "/audit" as Route, label: "Log Aktivitas", icon: ShieldCheck },
  { href: "/pengaturan" as Route, label: "Pengaturan Akses", icon: Users2 }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, activeRole, isReady, offline, toggleOffline, logout } = useAppState();

  React.useEffect(() => {
    if (!isReady) {
      return;
    }

    if (!currentUser) {
      router.replace("/");
      return;
    }

    if (!canAccessPath(currentUser.role, pathname)) {
      router.replace(defaultRouteByRole[currentUser.role]);
    }
  }, [currentUser, isReady, pathname, router]);

  if (!isReady || !currentUser || !activeRole) {
    return (
      <div className="min-h-screen bg-[linear-gradient(180deg,#f3f6ef_0%,#eef2ff_100%)] p-3 md:p-4 animate-in fade-in duration-500">
        <div className="mx-auto flex h-[calc(100vh-32px)] max-w-[1800px] gap-3">
          <div className="hidden w-[200px] flex-col rounded-2xl border border-white/60 bg-slate-900 p-3 lg:flex">
             <Skeleton className="h-5 w-3/4 bg-white/10 mb-6" />
             <div className="space-y-2">
               {Array.from({ length: 5 }).map((_, i) => (
                 <Skeleton key={i} className="h-9 w-full rounded-lg bg-white/5" />
               ))}
             </div>
             <div className="mt-auto">
               <Skeleton className="h-14 w-full rounded-lg bg-white/5" />
             </div>
          </div>
          
          <div className="flex flex-1 flex-col gap-3">
            <header className="h-16 rounded-2xl border border-white/70 bg-white/85 px-5 flex items-center justify-between">
              <Skeleton className="h-6 w-48" />
              <div className="flex gap-2">
                <Skeleton className="h-8 w-24 rounded-lg" />
                <Skeleton className="h-8 w-20 rounded-lg" />
              </div>
            </header>
            
            <main className="flex-1 bg-white/40 rounded-2xl border border-dashed border-white/60 p-6">
               <div className="grid gap-4">
                 <Skeleton className="h-28 w-full rounded-2xl" />
                 <div className="grid grid-cols-2 gap-4">
                    <Skeleton className="h-48 rounded-2xl" />
                    <Skeleton className="h-48 rounded-2xl" />
                 </div>
               </div>
            </main>
          </div>
        </div>
      </div>
    );
  }

  if (!canAccessPath(currentUser.role, pathname)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[linear-gradient(180deg,#f3f6ef_0%,#eef2ff_100%)] p-6">
        <Card className="w-full max-w-md border-white/70 bg-white/90">
          <CardContent className="space-y-3 p-8 text-center">
            <p className="text-lg font-semibold">Akses tidak diizinkan</p>
            <p className="text-sm text-muted-foreground">Anda sedang diarahkan ke fitur yang sesuai dengan role akun ini.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const allowedRoutes = new Set(roleRouteAccess[activeRole]);
  const visibleNavItems = navItems.filter((item) => allowedRoutes.has(item.href));

  return (
    <div className="h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.18),_transparent_32%),radial-gradient(circle_at_bottom_right,_rgba(245,158,11,0.16),_transparent_28%),linear-gradient(180deg,#f3f6ef_0%,#eef2ff_100%)] text-foreground">
      <div className="mx-auto flex h-full max-w-[1800px] gap-3 p-3 md:p-4">
        {/* Sidebar */}
        <aside className="hidden w-[200px] shrink-0 flex-col rounded-2xl bg-slate-950 p-3 text-white lg:flex overflow-hidden">
          <div className="flex flex-col h-full">
            {/* Brand */}
            <div className="flex items-center gap-2 px-1 mb-5">
              <div className="w-7 h-7 rounded-md bg-white/10 flex items-center justify-center overflow-hidden shrink-0">
                {currentUser.logoUrl ? (
                  <img src={currentUser.logoUrl} alt="Logo" className="w-full h-full object-contain" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-sky-400 to-indigo-600 flex items-center justify-center font-black text-[10px] italic">T</div>
                )}
              </div>
              <div className="min-w-0">
                <p className="text-[7px] uppercase font-bold tracking-[0.15em] text-sky-400 leading-none mb-0.5">POS</p>
                <p className="text-xs font-bold truncate leading-none">{currentUser.branch}</p>
              </div>
            </div>
            
            {/* Nav */}
            <nav className="flex-1 space-y-0.5 overflow-y-auto custom-scrollbar">
              {visibleNavItems.map((item) => {
                const Icon = item.icon;
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href as Route}
                    className={cn(
                      "flex items-center gap-2 rounded-lg px-2.5 py-2 text-[11px] transition-all font-medium",
                      active 
                        ? "bg-white text-slate-900 font-semibold shadow-sm" 
                        : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            
            {/* User */}
            <div className="mt-3 rounded-lg bg-white/5 p-2.5 border border-white/5">
              <p className="text-[10px] font-semibold text-white truncate">{currentUser.name}</p>
              <p className="text-[8px] font-bold text-sky-400 uppercase tracking-wider mt-0.5">{currentUser.role}</p>
            </div>
          </div>
        </aside>
        
        {/* Main Area */}
        <div className="flex flex-1 flex-col gap-3 min-w-0">
          {/* Header */}
          <header className="flex items-center justify-between rounded-2xl border border-white/70 bg-white/85 px-5 py-3 shadow-sm backdrop-blur">
            <div className="flex items-center gap-3">
              {currentUser.logoUrl ? (
                <img src={currentUser.logoUrl} alt="Logo" className="w-7 h-7 object-contain rounded-md" />
              ) : null}
              <h2 className="text-lg font-bold">{currentUser.name}</h2>
              <Badge variant="outline" className="capitalize text-[10px] px-2 py-0.5">{currentUser.role}</Badge>
              {offline ? (
                <Badge variant="warning" className="gap-1 text-[9px] uppercase font-bold">
                  <WifiOff className="h-2.5 w-2.5" />
                  Offline
                </Badge>
              ) : (
                <Badge variant="success" className="text-[9px] uppercase font-bold">Online</Badge>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={toggleOffline} className="rounded-lg text-[10px] font-bold px-3 h-8">
                {offline ? "Pulihkan" : "Sim. Offline"}
              </Button>
              <Button variant="outline" onClick={logout} className="rounded-lg text-[10px] font-bold px-3 h-8">Keluar</Button>
            </div>
          </header>
          {offline ? (
            <div className="rounded-xl border border-warning/30 bg-warning/10 px-4 py-2.5 text-xs text-warning font-medium">
              Mode offline aktif. Transaksi akan disinkronkan saat koneksi tersedia.
            </div>
          ) : null}
          <main className="flex-1 overflow-y-auto pr-1 custom-scrollbar">{children}</main>
        </div>
      </div>
      
      {/* AI Assistant Widget Global Overlay */}
      <PosAiChat />
    </div>
  );
}
