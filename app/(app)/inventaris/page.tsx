"use client";

import * as React from "react";
import { 
  Activity, 
  Search, 
  History, 
  AlertTriangle, 
  CheckCircle2, 
  Loader2,
  PackageCheck,
  ClipboardCheck
} from "lucide-react";
import { StockLevelBadge } from "@/components/domain/stock-level-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import { useAppState } from "@/components/providers/app-provider";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { CustomPagination } from "@/components/ui/custom-pagination";
import { Skeleton } from "@/components/ui/skeleton";

export default function InventarisPage() {
  const { currentUser, isReady } = useAppState();
  const { toast } = useToast();
  
  const [activeTab, setActiveTab] = React.useState("stok");
  const [products, setProducts] = React.useState<any[]>([]);
  const [stockLogs, setStockLogs] = React.useState<any[]>([]);
  const [selectedItemId, setSelectedItemId] = React.useState<number | null>(null);
  const [query, setQuery] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  
  // Pagination States
  const [prodPage, setProdPage] = React.useState(1);
  const [logPage, setLogPage] = React.useState(1);
  const pageSize = 8;
  
  // Opname form states
  const [physicalCount, setPhysicalCount] = React.useState<string>("");
  const [reason, setReason] = React.useState("Stock Opname Reguler");
  const [submitting, setSubmitting] = React.useState(false);

  const fetchData = React.useCallback(async () => {
    if (!currentUser?.storeId) return;
    setLoading(true);
    try {
      const [prodRes, logRes] = await Promise.all([
        fetch(`/api/products?storeId=${currentUser.storeId}`),
        fetch(`/api/stock/adjust?storeId=${currentUser.storeId}`)
      ]);
      
      if (prodRes.ok) {
        const data = await prodRes.json();
        setProducts(data);
        if (data.length > 0 && selectedItemId === null) {
          setSelectedItemId(data[0].id);
        }
      }
      if (logRes.ok) setStockLogs(await logRes.json());
    } catch (e) {
      toast({ title: "Gagal memuat data", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [currentUser?.storeId, selectedItemId, toast]);

  React.useEffect(() => {
    if (isReady && currentUser?.storeId) {
      fetchData();
    }
  }, [isReady, currentUser?.storeId, fetchData]);

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemId || physicalCount === "") return;
    
    setSubmitting(true);
    try {
      const res = await fetch('/api/stock/adjust', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: selectedItemId,
          userId: currentUser?.id,
          newQuantity: parseInt(physicalCount),
          reason: reason,
          type: 'adjustment'
        })
      });

      if (res.ok) {
        toast({ title: "Stok berhasil disesuaikan", description: "Audit trail telah dicatat otomatis." });
        setPhysicalCount("");
        fetchData();
        setActiveTab("stok");
      }
    } catch (e) {
      toast({ title: "Gagal menyesuaikan stok", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const getLevel = (current: number, min: number) => {
    if (current <= min) return "kritis";
    if (current <= min * 1.5) return "menipis";
    return "aman";
  };

  const filteredProducts = products.filter((p) => 
    p.name.toLowerCase().includes(query.toLowerCase()) || 
    p.sku.toLowerCase().includes(query.toLowerCase())
  );
  
  // Calculate Paginated Data
  const paginatedProducts = filteredProducts.slice((prodPage - 1) * pageSize, prodPage * pageSize);
  const totalProdPages = Math.ceil(filteredProducts.length / pageSize);

  const paginatedLogs = stockLogs.slice((logPage - 1) * pageSize, logPage * pageSize);
  const totalLogPages = Math.ceil(stockLogs.length / pageSize);

  const selectedItem = products.find((item) => item.id === selectedItemId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 flex items-center gap-3">
          <Activity className="text-sky-600" /> Manajemen Stok
        </h1>
        <p className="text-slate-500">Pantau pergerakan inventory dan lakukan stock opname untuk cabang {currentUser?.branch}.</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="bg-slate-100 p-1 rounded-2xl mb-6">
          <TabsTrigger value="stok" className="rounded-xl px-6 py-2.5 data-[state=active]:bg-white data-[state=active]:shadow-sm">
            <PackageCheck className="w-4 h-4 mr-2" /> Stok Aktif
          </TabsTrigger>
          <TabsTrigger value="opname" className="rounded-xl px-6 py-2.5 data-[state=active]:bg-white data-[state=active]:shadow-sm">
            <ClipboardCheck className="w-4 h-4 mr-2" /> Stock Opname
          </TabsTrigger>
          <TabsTrigger value="adjustment" className="rounded-xl px-6 py-2.5 data-[state=active]:bg-white data-[state=active]:shadow-sm">
            <History className="w-4 h-4 mr-2" /> Histori Adjustment
          </TabsTrigger>
        </TabsList>

        <TabsContent value="stok" className="space-y-4 animate-in fade-in duration-300">
           <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
              <Card className="border-white/70 bg-white/90 shadow-panel overflow-hidden flex flex-col">
                <CardHeader className="pb-3 border-b border-slate-100">
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <Input 
                      placeholder="Cari SKU atau nama barang..." 
                      className="pl-9 bg-slate-50 border-slate-200"
                      value={query}
                      onChange={e => { setQuery(e.target.value); setProdPage(1); }}
                    />
                  </div>
                </CardHeader>
                <CardContent className="p-0 flex-1">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                      <thead>
                        <tr className="bg-slate-50 text-slate-500 font-medium">
                          <th className="px-6 py-4">Produk</th>
                          <th className="px-6 py-4 text-center">SKU</th>
                          <th className="px-6 py-4 text-center">Stok</th>
                          <th className="px-6 py-4">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {loading ? (
                          Array.from({ length: 5 }).map((_, i) => (
                            <tr key={i}>
                              <td className="px-6 py-4"><Skeleton className="h-4 w-32" /></td>
                              <td className="px-6 py-4 text-center"><Skeleton className="h-4 w-16 mx-auto" /></td>
                              <td className="px-6 py-4 text-center"><Skeleton className="h-4 w-8 mx-auto" /></td>
                              <td className="px-6 py-4"><Skeleton className="h-6 w-20 rounded-full" /></td>
                            </tr>
                          ))
                        ) : paginatedProducts.map(item => (
                          <tr 
                            key={item.id} 
                            className={`cursor-pointer transition-colors ${selectedItemId === item.id ? 'bg-sky-50' : 'hover:bg-slate-50/50'}`}
                            onClick={() => setSelectedItemId(item.id)}
                          >
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <p className="font-semibold text-slate-900">{item.name}</p>
                                {item.last_opname_at && (
                                  <span title={`Terakhir Opname: ${new Date(item.last_opname_at).toLocaleDateString()}`}>
                                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                                </span>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-center font-mono text-xs">{item.sku}</td>
                            <td className="px-6 py-4 text-center font-bold">{item.current_stock}</td>
                            <td className="px-6 py-4">
                              <div className="flex flex-col">
                                <StockLevelBadge level={getLevel(item.current_stock, item.min_stock_threshold)} />
                                {item.last_opname_at && (
                                  <span className="text-[10px] text-slate-400 mt-1">Ganti: {new Date(item.last_opname_at).toLocaleDateString('id-ID')}</span>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
                <CustomPagination 
                  currentPage={prodPage} 
                  totalPages={totalProdPages} 
                  onPageChange={setProdPage} 
                  pageSize={pageSize}
                  totalItems={filteredProducts.length}
                />
              </Card>

              {selectedItem && (
                <Card className="border-none bg-slate-950 text-white shadow-2xl rounded-3xl h-fit sticky top-6">
                  <CardHeader className="bg-sky-500/10 border-b border-white/10 pb-6">
                    <div className="flex justify-between items-start">
                      <Badge variant="outline" className="text-sky-400 border-sky-400/30 mb-2 w-fit">Detail Inventaris</Badge>
                      {selectedItem.last_opname_at && (
                         <Badge variant="success" className="bg-green-500/10 text-green-400 border-green-500/20 gap-1">
                           <CheckCircle2 className="w-3 h-3" /> Ter-opname
                         </Badge>
                      )}
                    </div>
                    <CardTitle className="text-2xl font-black lg:text-3xl">{selectedItem.name}</CardTitle>
                    <CardDescription className="text-slate-400">SKU: {selectedItem.sku}</CardDescription>
                  </CardHeader>
                  <CardContent className="p-8 space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                        <p className="text-xs text-slate-500 mb-1">STOK SISTEM</p>
                        <p className="text-3xl font-black text-white">{selectedItem.current_stock}</p>
                      </div>
                      <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                        <p className="text-xs text-slate-500 mb-1">AMBANG MINIMUM</p>
                        <p className="text-3xl font-black text-amber-400">{selectedItem.min_stock_threshold}</p>
                      </div>
                    </div>
                    
                    <Separator className="bg-white/10" />
                    
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between"><span className="text-slate-500">Kategori</span><span className="font-bold">{selectedItem.category?.name}</span></div>
                      <div className="flex justify-between"><span className="text-slate-500">Harga Jual</span><span className="font-bold text-sky-400">Rp{Number(selectedItem.selling_price).toLocaleString()}</span></div>
                      <div className="flex justify-between"><span className="text-slate-500">Terakhir Opname</span><span className="font-bold">{selectedItem.last_opname_at ? new Date(selectedItem.last_opname_at).toLocaleDateString('id-ID') : 'Belum Pernah'}</span></div>
                    </div>

                    <div className="flex flex-col gap-3 pt-4">
                      <Button className="w-full bg-white text-slate-950 hover:bg-slate-200 h-12 rounded-xl font-bold" onClick={() => setActiveTab("opname")}>
                        <ClipboardCheck className="w-4 h-4 mr-2" /> Jalankan Stock Opname
                      </Button>
                      <Button variant="ghost" className="w-full h-12 text-slate-400 hover:text-white hover:bg-white/5" onClick={() => setActiveTab("adjustment")}>
                        <History className="w-4 h-4 mr-2" /> Riwayat Adjustment
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
           </div>
        </TabsContent>

        <TabsContent value="opname" className="animate-in slide-in-from-bottom-4 duration-300">
          <div className="max-w-2xl mx-auto">
            <Card className="border-white/70 bg-white shadow-xl rounded-3xl overflow-hidden">
              <div className="bg-slate-900 p-8 text-white relative">
                <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <ClipboardCheck className="text-sky-400" /> Panel Stock Opname
                </h2>
                <p className="text-slate-400 text-sm mt-1">Lakukan penghitungan fisik untuk mencocokkan stok di rak.</p>
              </div>
              <CardContent className="p-8">
                {selectedItem ? (
                  <form onSubmit={handleAdjust} className="space-y-6">
                    <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-slate-500">DATA SISTEM SAAT INI</p>
                        <h4 className="text-xl font-black text-slate-900">{selectedItem.name}</h4>
                        <p className="text-sm text-slate-500">SKU: {selectedItem.sku}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-3xl font-black text-slate-400">{selectedItem.current_stock}</p>
                        <Badge variant="outline">Stok Catat</Badge>
                      </div>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">Jumlah Fisik Ditemukan *</label>
                        <Input 
                          type="number" 
                          required 
                          className="h-14 text-2xl font-black bg-sky-50 border-sky-200 focus:ring-sky-500" 
                          placeholder="0"
                          value={physicalCount}
                          onChange={e => setPhysicalCount(e.target.value)}
                        />
                        <p className="text-[10px] text-slate-400 italic">Masukkan jumlah barang yang benar-benar ada di rak.</p>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">Alasan / Catatan</label>
                        <textarea 
                          className="w-full rounded-xl border-slate-200 bg-slate-50 p-3 text-sm focus:ring-2 focus:ring-sky-500 outline-none h-14"
                          value={reason}
                          onChange={e => setReason(e.target.value)}
                        />
                      </div>
                    </div>

                    {physicalCount !== "" && (
                      <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-3">
                        <AlertTriangle className="text-amber-600 h-5 w-5" />
                        <div className="text-sm">
                          {parseInt(physicalCount) > selectedItem.current_stock ? (
                            <p className="text-amber-800">Sistem akan mencatat **Surplus** (+{parseInt(physicalCount) - selectedItem.current_stock}) barang.</p>
                          ) : parseInt(physicalCount) < selectedItem.current_stock ? (
                            <p className="text-amber-800">Sistem akan mencatat **Defisit** (-{Math.abs(parseInt(physicalCount) - selectedItem.current_stock)}) barang.</p>
                          ) : (
                            <p className="text-green-700 font-bold">Stok Sesuai. Tidak ada perubahan yang dilakukan.</p>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="flex gap-3 pt-4">
                      <Button type="button" variant="ghost" className="flex-1 h-12 rounded-xl" onClick={() => setActiveTab("stok")}>Batal</Button>
                      <Button type="submit" className="flex-[2] h-12 bg-slate-900 rounded-xl font-bold shadow-lg" disabled={submitting || physicalCount === ""}>
                        {submitting && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                        Simpan & Update Stok
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="text-center py-20 text-slate-400">
                    <PackageCheck className="w-16 h-16 mx-auto mb-4 opacity-20" />
                    <p>Silakan pilih produk terlebih dahulu di tab "Stok Aktif".</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="adjustment" className="animate-in fade-in duration-300">
          <Card className="border-white/70 bg-white/90 shadow-panel overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between pb-4 border-b">
              <div>
                <CardTitle className="text-xl">Histori Penyesuaian Stok</CardTitle>
                <CardDescription>Audit trail lengkap untuk setiap perubahan stok manual di toko ini.</CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={fetchData} className="rounded-xl">
                <History className="w-4 h-4 mr-2" /> Refresh
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-medium">
                      <th className="px-6 py-4">Waktu</th>
                      <th className="px-6 py-4">Produk</th>
                      <th className="px-6 py-4">Perubahan</th>
                      <th className="px-6 py-4">Tipe</th>
                      <th className="px-6 py-4">Petugas</th>
                      <th className="px-6 py-4">Alasan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 text-slate-500">{new Date(log.created_at).toLocaleString('id-ID')}</td>
                        <td className="px-6 py-4 font-bold text-slate-900">{log.product?.name}</td>
                        <td className="px-6 py-4">
                          <span className={`font-bold ${log.quantity_change > 0 ? 'text-green-600' : 'text-red-500'}`}>
                            {log.quantity_change > 0 ? `+${log.quantity_change}` : log.quantity_change}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant={log.type === 'adjustment' ? 'secondary' : 'outline'} className="capitalize">{log.type}</Badge>
                        </td>
                        <td className="px-6 py-4">{log.user?.username}</td>
                        <td className="px-6 py-4 text-xs italic text-slate-500">{log.reference_id || '-'}</td>
                      </tr>
                    ))}
                    {stockLogs.length === 0 && (
                      <tr><td colSpan={6} className="px-6 py-20 text-center text-slate-400">Belum ada histori penyesuaian.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
            <CustomPagination 
              currentPage={logPage} 
              totalPages={totalLogPages} 
              onPageChange={setLogPage} 
              pageSize={pageSize}
              totalItems={stockLogs.length}
            />
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
