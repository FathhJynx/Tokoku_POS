"use client";

import * as React from "react";
import { ArrowRight, User, Clock, Database, FileText, ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { Badge } from "@/components/ui/badge";
import { CustomPagination } from "@/components/ui/custom-pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useAppState } from "@/components/providers/app-provider";

// Human-readable field labels
const fieldLabels: Record<string, string> = {
  stock: "Stok",
  current_stock: "Stok Saat Ini",
  purchase_price: "Harga Beli (HPP)",
  selling_price: "Harga Jual",
  quantity_change: "Perubahan Stok",
  name: "Nama Produk",
  sku: "Kode SKU",
  sale_id: "ID Transaksi",
  total: "Total Transaksi",
  payment: "Metode Bayar",
  items_count: "Jumlah Item",
  shift_id: "ID Shift",
  opening_balance: "Saldo Awal",
  actual_closing_balance: "Saldo Akhir",
  closing_time: "Waktu Tutup",
  id: "ID",
  product_id: "ID Produk",
  qty: "Jumlah",
  price: "Harga Satuan",
  margin: "Margin Keuntungan",
  selisih: "Selisih Stok",
};

function getLabel(key: string): string {
  return fieldLabels[key] || key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

function formatValue(key: string, value: any): string {
  if (value === null || value === undefined) return "-";
  
  // Currency fields
  if (['purchase_price', 'selling_price', 'total', 'opening_balance', 'actual_closing_balance', 'price', 'unit_price'].includes(key)) {
    return `Rp${Number(value).toLocaleString('id-ID')}`;
  }
  
  // Payment method
  if (key === 'payment') {
    const methods: Record<string, string> = { cash: 'Tunai', qris: 'QRIS', transfer: 'Transfer' };
    return methods[value] || String(value);
  }

  // Date fields
  if (key === 'closing_time' || key === 'created_at') {
    try { return new Date(value).toLocaleString('id-ID'); } catch { return String(value); }
  }

  // Quantity change with sign
  if (key === 'quantity_change') {
    const n = Number(value);
    return `${n > 0 ? '+' : ''}${n} Unit`;
  }

  // Stock
  if (key === 'stock' || key === 'current_stock') {
    return `${Number(value)} Unit`;
  }

  // Arrays (like items list)
  if (Array.isArray(value)) {
    return `${value.length} item`;
  }

  return String(value);
}

function ValueCard({ label, data, variant }: { label: string; data: any; variant: 'old' | 'new' }) {
  if (!data || (typeof data === 'object' && Object.keys(data).length === 0)) {
    return (
      <div className={cn(
        "rounded-2xl border p-5 space-y-3",
        variant === 'old' ? "bg-white border-slate-200" : "bg-sky-50/50 border-sky-200"
      )}>
        <Badge variant={variant === 'old' ? "secondary" : "default"} className={cn("rounded-lg px-3 text-[10px] font-bold uppercase", variant === 'new' && "bg-sky-600")}>{label}</Badge>
        <p className="text-sm text-slate-400 italic">Tidak ada data</p>
      </div>
    );
  }

  // Filter out nested arrays for main display
  const entries = Object.entries(data).filter(([_, v]) => !Array.isArray(v));
  const arrayEntries = Object.entries(data).filter(([_, v]) => Array.isArray(v));

  return (
    <div className={cn(
      "rounded-2xl border p-5 space-y-3",
      variant === 'old' ? "bg-white border-slate-200" : "bg-sky-50/50 border-sky-200"
    )}>
      <Badge variant={variant === 'old' ? "secondary" : "default"} className={cn("rounded-lg px-3 text-[10px] font-bold uppercase tracking-wider", variant === 'new' && "bg-sky-600")}>{label}</Badge>
      <div className="space-y-1">
        {entries.map(([key, val]) => (
          <div key={key} className="flex items-center justify-between py-2 border-b border-dashed border-slate-100 last:border-0">
            <span className="text-xs text-slate-500 font-medium">{getLabel(key)}</span>
            <span className={cn(
              "text-sm font-bold",
              variant === 'new' ? "text-sky-700" : "text-slate-900",
              key === 'quantity_change' && Number(val) > 0 && "text-emerald-600",
              key === 'quantity_change' && Number(val) < 0 && "text-red-600"
            )}>
              {formatValue(key, val)}
            </span>
          </div>
        ))}
      </div>
      {arrayEntries.map(([key, val]) => (
        <div key={key} className="mt-3">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">{getLabel(key)}</p>
          <div className="space-y-1.5">
            {(val as any[]).map((item, i) => (
              <div key={i} className="flex items-center gap-2 bg-slate-50 rounded-lg px-3 py-1.5 text-[11px]">
                <span className="text-slate-400 font-mono w-5">#{i + 1}</span>
                {Object.entries(item).map(([k, v]) => (
                  <span key={k} className="text-slate-600">
                    <span className="text-slate-400">{getLabel(k)}:</span>{' '}
                    <span className="font-semibold text-slate-900">{formatValue(k, v)}</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AuditPage() {
  const [logs, setLogs] = React.useState<any[]>([]);
  const [selectedId, setSelectedId] = React.useState<number | null>(null);
  const [filters, setFilters] = React.useState({
    actor: "",
    module: "",
  });
  const [loading, setLoading] = React.useState(true);
  const { currentUser, isReady } = useAppState();
  const { toast } = useToast();

  // Pagination
  const [page, setPage] = React.useState(1);
  const pageSize = 10;

  const fetchLogs = React.useCallback(async () => {
    if (!currentUser?.storeId) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/audit-logs?storeId=${currentUser.storeId}`);
      if (res.ok) {
        const data = await res.json();
        setLogs(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [currentUser?.storeId]);

  React.useEffect(() => {
    if (isReady && currentUser?.storeId) {
      fetchLogs();
    }
  }, [isReady, currentUser?.storeId, fetchLogs]);

  const selectedEntry = logs.find((entry) => entry.id === selectedId) ?? null;

  const filteredLogs = logs.filter((log) => {
    const matchActor = log.user?.username.toLowerCase().includes(filters.actor.toLowerCase()) || 
                       log.action.toLowerCase().includes(filters.actor.toLowerCase());
    const matchModule = log.target_table.toLowerCase().includes(filters.module.toLowerCase());
    return matchActor && matchModule;
  });

  const paginatedLogs = filteredLogs.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.ceil(filteredLogs.length / pageSize);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 flex items-center gap-3">
          Sistem Audit Log
        </h1>
        <p className="text-slate-500">Seluruh perubahan kritis pada harga, stok, dan transaksi toko dicatat secara permanen.</p>
      </div>

      <Card className="border-white/70 bg-white/90 shadow-panel overflow-hidden rounded-[28px]">
        <CardHeader className="bg-slate-900 text-white pb-8">
          <CardTitle className="text-xl">Strict Audit Trail</CardTitle>
          <CardDescription className="text-slate-400">Tinjauan detail perubahan payload untuk validasi integritas data.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 p-0">
          <div className="px-6 py-6 grid gap-4 md:grid-cols-3 bg-slate-50/50 border-b border-slate-100">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 ml-1">USER / AKTIVITAS</label>
              <Input
                placeholder="Cari aktor..."
                value={filters.actor}
                className="bg-white rounded-xl h-11"
                onChange={(event) => { setFilters((current) => ({ ...current, actor: event.target.value })); setPage(1); }}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 ml-1">MODUL / TABEL</label>
              <Input
                placeholder="Filter modul..."
                value={filters.module}
                className="bg-white rounded-xl h-11"
                onChange={(event) => { setFilters((current) => ({ ...current, module: event.target.value })); setPage(1); }}
              />
            </div>
            <div className="flex items-end">
              <Button variant="secondary" onClick={fetchLogs} className="w-full h-11 rounded-xl bg-white border-slate-200">
                Segarkan Data
              </Button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-slate-50 text-slate-500 font-medium">
                <tr>
                  <th className="px-6 py-4">Pengguna</th>
                  <th className="px-6 py-4">Aktivitas</th>
                  <th className="px-6 py-4 text-center">Modul</th>
                  <th className="px-6 py-4">Waktu Kejadian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                   Array.from({ length: 8 }).map((_, i) => (
                    <tr key={i}>
                      <td className="px-6 py-4">
                        <div className="space-y-2">
                          <Skeleton className="h-4 w-28 rounded-full" />
                          <Skeleton className="h-3 w-16 rounded-full" />
                        </div>
                      </td>
                      <td className="px-6 py-4"><Skeleton className="h-4 w-48 rounded-full" /></td>
                      <td className="px-6 py-4 text-center"><Skeleton className="h-6 w-20 rounded-full mx-auto" /></td>
                      <td className="px-6 py-4"><Skeleton className="h-4 w-32 rounded-full" /></td>
                    </tr>
                   ))
                ) : paginatedLogs.length > 0 ? (
                  paginatedLogs.map((entry) => (
                    <tr
                      key={entry.id}
                      className="cursor-pointer bg-white transition hover:bg-sky-50"
                      onClick={() => setSelectedId(entry.id)}
                    >
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-900">{entry.user?.username || 'System'}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{entry.user?.role || 'Service'}</p>
                      </td>
                      <td className="px-6 py-4 text-slate-700 font-medium">{entry.action}</td>
                      <td className="px-6 py-4 text-center">
                        <Badge variant="outline" className="font-normal rounded-lg bg-slate-50">{entry.target_table}</Badge>
                      </td>
                      <td className="px-6 py-4 text-slate-500 font-mono text-xs">{new Date(entry.created_at).toLocaleString("id-ID")}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="px-6 py-20 text-center text-slate-400">
                      <div className="max-w-[200px] mx-auto opacity-50 space-y-2">
                        <p className="text-lg font-bold">Log Kosong</p>
                        <p className="text-xs">Tidak ada riwayat aktivitas yang sesuai dengan filter.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
        <CustomPagination 
          currentPage={page} 
          totalPages={totalPages} 
          onPageChange={setPage} 
          pageSize={pageSize}
          totalItems={filteredLogs.length}
        />
      </Card>

      {/* Detail Dialog */}
      <Dialog open={Boolean(selectedId)} onOpenChange={(open) => !open && setSelectedId(null)}>
        <DialogContent className="max-w-2xl rounded-[28px] p-0 overflow-hidden border-none shadow-2xl">
          {/* Header */}
          <div className="bg-slate-950 px-8 py-6 text-white">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">{selectedEntry?.action || 'Audit Detail'}</DialogTitle>
              <DialogDescription className="text-slate-400 text-xs mt-1">
                Waktu: {selectedEntry ? new Date(selectedEntry.created_at).toLocaleString('id-ID') : '-'}
              </DialogDescription>
            </DialogHeader>
            {/* Meta row */}
            {selectedEntry && (
              <div className="flex flex-wrap gap-4 mt-5">
                <div className="flex items-center gap-2 bg-white/5 rounded-lg px-3 py-2">
                  <User className="w-3.5 h-3.5 text-sky-400" />
                  <span className="text-xs font-medium">{selectedEntry.user?.username || 'System'}</span>
                  <Badge className="bg-sky-500/20 text-sky-300 border-0 text-[9px] font-bold uppercase px-1.5 py-0">{selectedEntry.user?.role || 'service'}</Badge>
                </div>
                <div className="flex items-center gap-2 bg-white/5 rounded-lg px-3 py-2">
                  <Database className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-xs font-medium text-slate-300">Modul: {selectedEntry.target_table}</span>
                </div>
                <div className="flex items-center gap-2 bg-white/5 rounded-lg px-3 py-2">
                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-xs font-mono text-slate-400">ID #{selectedEntry.id}</span>
                </div>
              </div>
            )}
          </div>

          {/* Body */}
          <div className="p-6 bg-slate-50 space-y-4 max-h-[60vh] overflow-y-auto custom-scrollbar">
            {selectedEntry ? (
              <>
                <div className="grid gap-4 md:grid-cols-2">
                  <ValueCard label="Sebelum" data={selectedEntry.old_values} variant="old" />
                  <ValueCard label="Sesudah" data={selectedEntry.new_values} variant="new" />
                </div>

                {/* Visual diff for matching keys */}
                {selectedEntry.old_values && selectedEntry.new_values && (() => {
                  const oldKeys = Object.keys(selectedEntry.old_values).filter(k => !Array.isArray(selectedEntry.old_values[k]));
                  const changedKeys = oldKeys.filter(k => 
                    k in selectedEntry.new_values && 
                    String(selectedEntry.old_values[k]) !== String(selectedEntry.new_values[k])
                  );
                  if (changedKeys.length === 0) return null;
                  return (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 space-y-3">
                      <p className="text-[10px] font-bold text-amber-600 uppercase tracking-widest">Ringkasan Perubahan</p>
                      <div className="space-y-2">
                        {changedKeys.map(key => (
                          <div key={key} className="flex items-center gap-3 text-sm">
                            <span className="text-slate-500 font-medium min-w-[120px]">{getLabel(key)}</span>
                            <span className="font-semibold text-red-500 line-through">{formatValue(key, selectedEntry.old_values[key])}</span>
                            <ArrowRight className="w-4 h-4 text-amber-500 shrink-0" />
                            <span className="font-bold text-emerald-600">{formatValue(key, selectedEntry.new_values[key])}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </>
            ) : null}
          </div>

          {/* Footer */}
          <div className="bg-white border-t border-slate-100 px-6 py-4 flex justify-end">
            <Button variant="default" onClick={() => setSelectedId(null)} className="rounded-xl px-8 h-10 bg-slate-900 text-sm font-bold">
              Tutup
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

