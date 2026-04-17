"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname, useRouter } from "next/navigation";
import { Activity, ClipboardList, LayoutDashboard, ShieldCheck, ShoppingCart, Users2, WifiOff, MapPin, Truck } from "lucide-react";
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
      <div className="min-h-screen bg-[linear-gradient(180deg,#f3f6ef_0%,#eef2ff_100%)] p-4 md:p-6 animate-in fade-in duration-500">
        <div className="mx-auto flex h-[calc(100vh-48px)] max-w-[1800px] gap-4">
          <div className="hidden w-72 flex-col rounded-[28px] border border-white/60 bg-slate-900 px-5 py-6 lg:flex">
             <Skeleton className="h-6 w-3/4 bg-white/10 mb-2" />
             <Skeleton className="h-8 w-1/2 bg-white/10 mb-8" />
             <div className="space-y-3">
               {Array.from({ length: 5 }).map((_, i) => (
                 <Skeleton key={i} className="h-11 w-full rounded-2xl bg-white/5" />
               ))}
             </div>
             <div className="mt-auto">
               <Skeleton className="h-20 w-full rounded-2xl bg-white/5" />
             </div>
          </div>
          
          <div className="flex flex-1 flex-col gap-4">
            <header className="h-24 rounded-[28px] border border-white/70 bg-white/85 p-5 flex items-center justify-between">
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-48" />
              </div>
              <div className="flex gap-2">
                <Skeleton className="h-10 w-32 rounded-xl" />
                <Skeleton className="h-10 w-24 rounded-xl" />
              </div>
            </header>
            
            <main className="flex-1 bg-white/40 rounded-[28px] border border-dashed border-white/60 p-8">
               <div className="grid gap-6">
                 <Skeleton className="h-32 w-full rounded-3xl" />
                 <div className="grid grid-cols-2 gap-6">
                    <Skeleton className="h-64 rounded-3xl" />
                    <Skeleton className="h-64 rounded-3xl" />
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
      <div className="mx-auto flex h-full max-w-[1800px] gap-4 p-4 md:p-6">
        <aside className="hidden w-72 flex-col rounded-[28px] border border-white/60 bg-slate-950 px-5 py-6 text-white shadow-panel lg:flex overflow-hidden">
          <div className="flex flex-col h-full">
            <div className="space-y-4 flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden">
                  {currentUser.logoUrl ? (
                    <img src={currentUser.logoUrl} alt="Logo" className="w-full h-full object-contain p-1" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-sky-400 to-indigo-600 flex items-center justify-center font-black text-xl italic">T</div>
                  )}
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold tracking-[0.2em] text-sky-400">Panel Operasional</p>
                  <h1 className="text-xl font-black tracking-tight truncate w-40">{currentUser.branch}</h1>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed font-medium">Sistem Manajemen Bisnis Terintegrasi TokoKu v1.0. Akses panel dibatasi berdasarkan otorisasi peran pengguna.</p>
            </div>
            
            <nav className="mt-8 grid gap-2 overflow-y-auto flex-1 pr-2 custom-scrollbar">
              {visibleNavItems.map((item) => {
                const Icon = item.icon;
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href as Route}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl px-4 py-3.5 text-sm transition font-semibold",
                      active ? "bg-white text-slate-950 shadow-lg" : "text-slate-400 hover:bg-white/5 hover:text-white"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            
            <div className="mt-6 space-y-3 rounded-2xl border border-white/10 bg-white/5 p-5 flex-shrink-0">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Pengguna Aktif</p>
                <p className="text-sm font-black text-white">{currentUser.name}</p>
              </div>
              <div className="rounded-xl border border-sky-300/20 bg-sky-300/5 px-3 py-2 text-[10px] font-bold text-sky-300 uppercase tracking-wider">
                Peran: {currentUser.role}
              </div>
            </div>
          </div>
        </aside>
        
        <div className="flex flex-1 flex-col gap-4 min-w-0">
          <header className="flex flex-col gap-3 rounded-[28px] border border-white/70 bg-white/85 p-5 shadow-panel backdrop-blur md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Profil Pengguna</p>
              <div className="mt-1 flex items-center gap-3">
                {currentUser.logoUrl ? (
                  <img src={currentUser.logoUrl} alt="Logo" className="w-8 h-8 object-contain rounded-lg" />
                ) : null}
                <h2 className="text-2xl font-semibold">{currentUser.name}</h2>
                <Badge variant="outline" className="capitalize">{currentUser.role}</Badge>
                {offline ? (
                  <Badge variant="warning" className="gap-1 text-[10px] uppercase font-bold">
                    <WifiOff className="h-3 w-3" />
                    Mode Offline
                  </Badge>
                ) : (
                  <Badge variant="success" className="text-[10px] uppercase font-bold">Sinkronisasi Realtime</Badge>
                )}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="secondary" onClick={toggleOffline} className="rounded-xl text-xs font-bold px-5">
                {offline ? "Pulihkan Koneksi" : "Simulasi Offline"}
              </Button>
              <Button variant="outline" onClick={logout} className="rounded-xl text-xs font-bold px-5">Keluar</Button>
            </div>
          </header>
          {offline ? (
            <div className="rounded-2xl border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-warning font-medium">
              Mode offline aktif. Anda tetap bisa bertugas, transaksi akan disinkronkan saat koneksi tersedia kembali.
            </div>
          ) : null}
          <main className="flex-1 overflow-y-auto pr-2 custom-scrollbar">{children}</main>
        </div>
      </div>
      
      {/* AI Assistant Widget Global Overlay */}
      <PosAiChat />
    </div>
  );
}
