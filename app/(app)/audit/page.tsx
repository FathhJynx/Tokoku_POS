"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { Badge } from "@/components/ui/badge";
import { CustomPagination } from "@/components/ui/custom-pagination";
import { Skeleton } from "@/components/ui/skeleton";

export default function AuditPage() {
  const [logs, setLogs] = React.useState<any[]>([]);
  const [selectedId, setSelectedId] = React.useState<number | null>(null);
  const [filters, setFilters] = React.useState({
    actor: "",
    module: "",
  });
  const [loading, setLoading] = React.useState(true);
  const { toast } = useToast();

  // Pagination
  const [page, setPage] = React.useState(1);
  const pageSize = 10;

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/audit-logs');
      if (res.ok) {
        const data = await res.json();
        setLogs(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchLogs();
  }, []);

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

      <Dialog open={Boolean(selectedId)} onOpenChange={(open) => !open && setSelectedId(null)}>
        <DialogContent className="max-w-2xl rounded-[32px] p-0 overflow-hidden border-none shadow-2xl">
          <div className="bg-slate-950 p-8 text-white">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black">Audit Detail</DialogTitle>
              <DialogDescription className="text-slate-400 font-mono text-xs">LOG_ID: {selectedEntry?.id} | TABLE: {selectedEntry?.target_table}</DialogDescription>
            </DialogHeader>
          </div>
          <div className="p-8 bg-slate-50">
            {selectedEntry ? (
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-3">
                  <Badge variant="secondary" className="rounded-lg px-3">NILAI LAMA</Badge>
                  <pre className="rounded-2xl border border-slate-200 bg-white p-5 text-[10px] font-mono overflow-auto max-h-[350px] shadow-sm">
                    {JSON.stringify(selectedEntry.old_values, null, 2) || '// Tidak ada data'}
                  </pre>
                </div>
                <div className="space-y-3">
                  <Badge className="rounded-lg px-3 bg-sky-600">NILAI BARU</Badge>
                  <pre className="rounded-2xl border border-sky-100 bg-sky-50/30 p-5 text-[10px] font-mono text-sky-900 overflow-auto max-h-[350px] shadow-sm">
                    {JSON.stringify(selectedEntry.new_values, null, 2) || '// Tidak ada perubahan'}
                  </pre>
                </div>
              </div>
            ) : null}
            <div className="mt-8 flex justify-end">
              <Button variant="default" onClick={() => setSelectedId(null)} className="rounded-xl px-10 h-11 bg-slate-900">
                Selesai Tinjau
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
