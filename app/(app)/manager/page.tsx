"use client";

import * as React from "react";
import { MetricCard } from "@/components/domain/metric-card";
import { StockLevelBadge } from "@/components/domain/stock-level-badge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { useAppState } from "@/components/providers/app-provider";
import { Skeleton } from "@/components/ui/skeleton";

export default function ManagerPage() {
  const { currentUser, isReady } = useAppState();
  const [stats, setStats] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [lastUpdated, setLastUpdated] = React.useState<string>("Baru saja");

  const fetchStats = async () => {
    if (!currentUser?.storeId) return;
    try {
      const res = await fetch(`/api/dashboard/stats?storeId=${currentUser.storeId}`);
      if (res.ok) {
        const data = await res.json();
        setStats(data);
        setLastUpdated(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      }
    } catch (e) {
      console.error("Failed to fetch dashboard stats", e);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (isReady && currentUser?.storeId) {
      fetchStats();
      // REAL-TIME: Perbarui data setiap 30 detik
      const interval = setInterval(fetchStats, 30000);
      return () => clearInterval(interval);
    }
  }, [isReady, currentUser?.storeId]);

  if (loading) {
    // ... (Keep existing loading skeleton)
    return (
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="grid gap-4 xl:grid-cols-3">
          <Skeleton className="h-32 rounded-3xl" />
          <Skeleton className="h-32 rounded-3xl" />
          <Skeleton className="h-32 rounded-3xl" />
        </div>
        <Card className="border-white/70 bg-white/90">
          <CardHeader>
            <Skeleton className="h-6 w-48 mb-2" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent className="h-[350px] pt-4">
            <Skeleton className="h-full w-full rounded-2xl" />
          </CardContent>
        </Card>
        <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
          <Skeleton className="h-[400px] rounded-[32px]" />
          <Skeleton className="h-[400px] rounded-[32px]" />
        </div>
      </div>
    );
  }

  const metrics = [
    { 
      label: "Penjualan Hari Ini", 
      value: `Rp${(stats?.salesToday || 0).toLocaleString("id-ID")}`, 
      delta: "Total bruto hari ini", 
      tone: "positive" as const 
    },
    { 
      label: "Transaksi Shift Aktif", 
      value: (stats?.activeTransactionsCount || 0).toString(), 
      delta: `Terakhir sinkron: ${lastUpdated}`, 
      tone: "neutral" as const 
    },
    { 
      label: "Item Kritis", 
      value: (stats?.criticalItemsCount || 0).toString(), 
      delta: "Perlu segera restok", 
      tone: (stats?.criticalItemsCount > 0 ? "warning" : "positive") as "warning" | "positive"
    },
  ];

  return (
    <div className="space-y-4">
      <section className="grid gap-4 xl:grid-cols-3">
        {metrics.map((metric) => (
          <MetricCard key={metric.label} metric={metric} />
        ))}
      </section>

      {/* Chart Section */}
      <Card className="border-white/70 bg-white/90">
        <CardHeader>
          <CardTitle>Trend Penjualan (7 Hari Terakhir)</CardTitle>
          <CardDescription>Visualisasi pertumbuhan pendapatan harian yang sinkron dengan database.</CardDescription>
        </CardHeader>
        <CardContent className="h-[350px] w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={stats?.salesHistory} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis 
                dataKey="date" 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: '#64748B', fontSize: 12}}
                dy={10} 
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: '#64748B', fontSize: 12}}
                tickFormatter={(value) => `Rp${(value / 1000).toLocaleString()}k`}
              />
              <Tooltip 
                contentStyle={{ 
                  borderRadius: '16px', 
                  border: '1px solid #E2E8F0', 
                  boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(4px)'
                }}
                formatter={(value: any) => [`Rp${value.toLocaleString("id-ID")}`, "Penjualan"]}
              />
              <Area 
                type="monotone" 
                dataKey="amount" 
                stroke="#0ea5e9" 
                strokeWidth={4} 
                fillOpacity={1} 
                fill="url(#colorAmount)" 
                animationDuration={1500}
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <section className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="border-white/70 bg-white/90">
          <CardHeader>
            <CardTitle>Low-stock pulse board</CardTitle>
            <CardDescription>Daftar produk dengan stok terendah yang sinkron secara real-time.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {stats?.pulseBoardProducts && stats.pulseBoardProducts.length > 0 ? (
              stats.pulseBoardProducts.map((item: any) => {
                // Logika Bar Fungsional:
                // Kita anggap "Full Safe" adalah 2x batas minimum.
                // Jika stok = minimum, bar menunjukkan 50% (kuning).
                const safeZone = item.minimumStock * 2;
                const percentage = item.minimumStock > 0 
                  ? Math.min((item.currentStock / safeZone) * 100, 100) 
                  : 100;
                  
                let barColor = "bg-sky-500";
                if (item.level === 'kritis') barColor = "bg-red-500";
                else if (item.level === 'menipis') barColor = "bg-amber-500";

                return (
                  <div key={item.id} className="rounded-2xl border border-border bg-slate-50 p-4">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <div>
                        <p className="font-semibold">{item.name}</p>
                        <p className="text-sm text-muted-foreground">{item.sku} - {item.category}</p>
                      </div>
                      <StockLevelBadge level={item.level} />
                    </div>
                    <div className="mt-4 space-y-2">
                      <div className="flex justify-between text-sm text-muted-foreground">
                        <span className="font-bold text-slate-700">{item.currentStock} <span className="font-normal text-slate-400">/ minimum {item.minimumStock}</span></span>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 font-mono italic">Sinkron {lastUpdated}</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                        <div 
                           className={`h-full transition-all duration-1000 ease-out ${barColor}`} 
                           style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-10 text-center text-muted-foreground">Tidak ada produk ditemukan.</div>
            )}
          </CardContent>
        </Card>
        <Card className="border-white/70 bg-slate-950 text-white">
          <CardHeader>
            <CardTitle>Operational notes</CardTitle>
            <CardDescription className="text-slate-400">Ringkasan kesehatan operasional toko berdasarkan data sistem.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-400">Status Operasional</p>
              <p className="mt-2 text-3xl font-semibold">{stats?.salesToday > 0 ? "AKTIF" : "SIAGA"}</p>
              <p className="mt-2 text-sm text-slate-300">
                {stats?.salesToday > 0 ? "Toko produktif dengan aliran transaksi masuk." : "Menunggu transaksi pertama untuk hari ini."}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-400">Kesehatan Inventaris</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant={stats?.criticalItemsCount > 0 ? "warning" : "success"}>
                  {stats?.criticalItemsCount > 0 ? `${stats.criticalItemsCount} Item Kritis` : "Stok Aman"}
                </Badge>
                <Badge variant="outline" className="border-white/20 text-white">Database Sinkron</Badge>
              </div>
            </div>
            {stats?.criticalItemsCount > 0 ? (
              <div className="rounded-2xl border border-warning/20 bg-warning/10 p-4 text-warning">
                Peringatan: Terdapat {stats.criticalItemsCount} produk yang stoknya sudah di bawah batas minimum. Segera lakukan pengadaan.
              </div>
            ) : (
              <div className="rounded-2xl border border-success/20 bg-success/10 p-4 text-success">
                Semua stok produk terpantau dalam kondisi aman dan mencukupi.
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
