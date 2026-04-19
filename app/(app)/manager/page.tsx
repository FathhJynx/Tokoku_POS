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
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from 'recharts';
import { useAppState } from "@/components/providers/app-provider";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { TrendingUp, TrendingDown, DollarSign, ArrowUpRight, ArrowDownRight, Wallet, History, ShoppingCart, Receipt, Package, Truck } from "lucide-react";

export default function ManagerPage() {
  const { currentUser, isReady } = useAppState();
  const [stats, setStats] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [period, setPeriod] = React.useState<'day' | 'month' | 'year'>('month');
  const [lastUpdated, setLastUpdated] = React.useState<string>("Baru saja");
  const [historyFilter, setHistoryFilter] = React.useState<'all' | 'income' | 'expense'>('all');


  const fetchStats = async () => {
    if (!currentUser?.storeId) return;
    try {
      const res = await fetch(`/api/dashboard/stats?storeId=${currentUser.storeId}&period=${period}`);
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
  }, [isReady, currentUser?.storeId, period]);

  if (loading) {
    return (
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="grid gap-4 xl:grid-cols-4">
          <Skeleton className="h-32 rounded-3xl" />
          <Skeleton className="h-32 rounded-3xl" />
          <Skeleton className="h-32 rounded-3xl" />
          <Skeleton className="h-32 rounded-3xl" />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
           <Skeleton className="h-[400px] rounded-3xl" />
           <Skeleton className="h-[400px] rounded-3xl" />
        </div>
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
      label: "Pemasukan Total", 
      value: `Rp${(stats?.totalIncome || 0).toLocaleString("id-ID")}`, 
      delta: "Seluruh penjualan tercatat", 
      tone: "positive" as const 
    },
    { 
      label: "Pengeluaran Total", 
      value: `Rp${(stats?.totalExpense || 0).toLocaleString("id-ID")}`, 
      delta: "Restock, PO, & Kas Keluar", 
      tone: "warning" as const 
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
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <MetricCard key={metric.label} metric={metric} />
        ))}
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        {/* Tracker Section (Summary Card) */}
        <Card className="border-white/70 bg-gradient-to-br from-white to-slate-50/50 shadow-sm rounded-[32px] overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-2 bg-slate-900 text-white p-6">
            <div className="space-y-1">
              <CardTitle className="text-xl">Financial Tracker</CardTitle>
              <CardDescription className="text-slate-400">Ringkasan arus kas masuk dan keluar dari operasional.</CardDescription>
            </div>
            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
               <Wallet className="w-6 h-6 text-sky-400" />
            </div>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
             <div className="grid grid-cols-2 gap-8">
                <div className="space-y-2">
                   <div className="flex items-center gap-2 text-emerald-600 font-black text-xs uppercase tracking-widest">
                      <ArrowUpRight className="w-4 h-4" /> Pemasukan
                   </div>
                   <p className="text-3xl font-black text-slate-900">Rp{(stats?.totalIncome || 0).toLocaleString("id-ID")}</p>
                   <p className="text-[10px] font-bold text-slate-400">SUMBER: TRANSAKSI KASIR</p>
                </div>
                <div className="space-y-2 text-right">
                   <div className="flex items-center justify-end gap-2 text-red-500 font-black text-xs uppercase tracking-widest">
                      <ArrowDownRight className="w-4 h-4" /> Pengeluaran
                   </div>
                   <p className="text-3xl font-black text-slate-900">Rp{(stats?.totalExpense || 0).toLocaleString("id-ID")}</p>
                   <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">SUMBER: RESTOCK, PO, OPERASIONAL</p>
                </div>
             </div>

             <div className="pt-6 border-t border-slate-100">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Net Profit Arus Kas</p>
                  <p className={`text-xl font-black ${stats?.totalIncome - stats?.totalExpense >= 0 ? "text-sky-600" : "text-red-600"}`}>
                    Rp{(stats?.totalIncome - stats?.totalExpense).toLocaleString("id-ID")}
                  </p>
                </div>
                <Progress 
                  value={stats?.totalIncome > 0 ? (stats?.totalIncome / (stats?.totalIncome + stats?.totalExpense)) * 100 : 0} 
                  className="h-3 rounded-full bg-slate-100"
                />
             </div>
           </CardContent>
         </Card>

         {/* Sales Performance Chart (Bar Chart) */}
         <Card className="border-white/70 bg-white/90 shadow-sm rounded-[32px] overflow-hidden flex flex-col">
           <CardHeader className="flex flex-row items-center justify-between space-y-0 p-8 pb-4">
             <div className="space-y-1">
               <CardTitle className="text-xl font-black text-[#0f2b4a] flex items-center gap-2">
                 <TrendingUp className="w-5 h-5 text-emerald-500" /> Performa Penjualan
               </CardTitle>
               <CardDescription>Tren omset kargo operasional cabang.</CardDescription>
             </div>
             <Select value={period} onValueChange={(v: any) => setPeriod(v)}>
               <SelectTrigger className="w-[100px] h-9 rounded-xl bg-slate-50 border-slate-200 font-bold text-[10px] uppercase tracking-wider">
                 <SelectValue />
               </SelectTrigger>
               <SelectContent className="rounded-xl border-slate-100 shadow-xl">
                  <SelectItem value="day" className="font-bold">Harian</SelectItem>
                  <SelectItem value="month" className="font-bold">Bulanan</SelectItem>
                  <SelectItem value="year" className="font-bold">Tahunan</SelectItem>
               </SelectContent>
             </Select>
           </CardHeader>
           <CardContent className="flex-1 min-h-[300px] w-full px-8 pb-8">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={stats?.chartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.5} />
                 <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 'bold'}} dy={10} />
                 <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 'bold'}} tickFormatter={(value) => `Rp${(value / 1000).toLocaleString()}k`} />
                 <Tooltip cursor={{fill: 'rgba(59, 130, 246, 0.05)'}} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', backgroundColor: 'white', padding: '12px' }} formatter={(value: any) => [`Rp${value.toLocaleString()}`, 'Omset']} />
                 <Bar dataKey="income" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={period === 'year' ? 40 : 20} />
               </BarChart>
             </ResponsiveContainer>
           </CardContent>
         </Card>
       </div>

       {/* SECOND ROW — Arus Kas & History */}
       <div className="grid gap-4 xl:grid-cols-2">
         {/* Profit & Loss Analysis Chart (Area Chart) */}
         <Card className="border-white/70 bg-white/90 shadow-sm rounded-[32px] overflow-hidden">
           <CardHeader className="p-8 pb-2">
             <CardTitle className="text-xl font-black text-[#0f2b4a]">Analisis Arus Kas</CardTitle>
             <CardDescription>Pemasukan vs Pengeluaran.</CardDescription>
           </CardHeader>
           <CardContent className="h-[300px] w-full px-8 pb-8">
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={stats?.chartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                 <defs>
                   <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.1}/>
                     <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                   </linearGradient>
                 </defs>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.5} />
                 <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 'bold'}} />
                 <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 'bold'}} tickFormatter={(value) => `Rp${(value / 1000).toLocaleString()}k`} />
                 <Tooltip />
                 <Area type="monotone" dataKey="income" stroke="#0ea5e9" fillOpacity={1} fill="url(#colorIncome)" strokeWidth={3} />
                 <Area type="monotone" dataKey="expense" stroke="#f43f5e" fill="transparent" strokeWidth={2} strokeDasharray="5 5" />
               </AreaChart>
             </ResponsiveContainer>
           </CardContent>
         </Card>

         {/* Finance History Section */}
         <Card className="border-white/70 bg-white/90 shadow-sm rounded-[32px] overflow-hidden">
           <CardHeader className="flex flex-row items-center justify-between space-y-0 p-8 pb-4">
             <div className="flex items-center gap-3">
               <div className="w-10 h-10 bg-slate-900 rounded-2xl flex items-center justify-center">
                 <History className="w-5 h-5 text-white" />
               </div>
               <div>
                 <CardTitle className="text-lg">Histori Keuangan</CardTitle>
                 <CardDescription>Transaksi terbaru.</CardDescription>
               </div>
             </div>
             <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
               {(['all', 'income', 'expense'] as const).map((f) => (
                 <button
                   key={f}
                   onClick={() => setHistoryFilter(f)}
                   className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                     historyFilter === f ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                   }`}
                 >
                   {f === 'all' ? 'Semua' : f === 'income' ? 'Masuk' : 'Keluar'}
                 </button>
               ))}
             </div>
           </CardHeader>
           <CardContent className="px-6 pb-6">
             <div className="space-y-2 max-h-[450px] overflow-y-auto pr-2">
               {stats?.financeHistory && stats.financeHistory.length > 0 ? (
                 stats.financeHistory
                   .filter((item: any) => historyFilter === 'all' || item.type === historyFilter)
                   .map((item: any) => {
                  const isIncome = item.type === 'income';
                  const categoryIcons: Record<string, React.ReactNode> = {
                    'Penjualan': <ShoppingCart className="w-4 h-4" />,
                    'Kas Keluar': <Receipt className="w-4 h-4" />,
                    'Restock': <Package className="w-4 h-4" />,
                    'Purchase Order': <Truck className="w-4 h-4" />,
                  };
                  
                  return (
                    <div
                      key={item.id}
                      className="flex items-center gap-4 p-4 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors"
                    >
                      {/* Icon */}
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isIncome ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-500'
                      }`}>
                        {categoryIcons[item.category] || (isIncome ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />)}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${
                            isIncome ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'
                          }`}>
                            {item.category}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {item.user}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-slate-700 truncate">
                          {item.description}
                        </p>
                      </div>

                      {/* Amount & Date */}
                      <div className="text-right shrink-0">
                        <p className={`text-sm font-black ${isIncome ? 'text-emerald-600' : 'text-red-500'}`}>
                          {isIncome ? '+' : '-'}Rp{item.amount.toLocaleString('id-ID')}
                        </p>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                          {new Date(item.date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: '2-digit' })}
                          {' '}
                          {new Date(item.date).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  );
                })
            ) : (
              <div className="py-16 text-center text-slate-400">
                <History className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="font-semibold">Belum ada histori transaksi</p>
                <p className="text-xs mt-1">Data akan muncul setelah ada transaksi penjualan atau pengeluaran.</p>
              </div>
            )}
            {stats?.financeHistory && 
              stats.financeHistory.filter((i: any) => historyFilter === 'all' || i.type === historyFilter).length === 0 &&
              stats.financeHistory.length > 0 && (
              <div className="py-10 text-center text-slate-400">
                <p className="font-semibold text-sm">Tidak ada data untuk filter "{historyFilter === 'income' ? 'Pemasukan' : 'Pengeluaran'}"</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>

      <section className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="border-white/70 bg-white/90 rounded-[32px]">
          <CardHeader>
            <CardTitle>Low-stock pulse board</CardTitle>
            <CardDescription>Daftar produk dengan stok terendah yang sinkron secara real-time.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {stats?.pulseBoardProducts && stats.pulseBoardProducts.length > 0 ? (
              stats.pulseBoardProducts.map((item: any) => {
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
        <Card className="border-white/70 bg-slate-950 text-white rounded-[32px]">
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
