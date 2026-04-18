"use client";

import * as React from "react";
import { Search, ClipboardCheck, Loader2, Save, Minus, Plus, RefreshCw, Box } from "lucide-react";
import { useAppState } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CustomPagination } from "@/components/ui/custom-pagination";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export default function StockOpnamePage() {
  const { currentUser, isReady } = useAppState();
  const { toast } = useToast();
  
  const [products, setProducts] = React.useState<any[]>([]);
  const [history, setHistory] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [query, setQuery] = React.useState("");
  
  const [page, setPage] = React.useState(1);
  const pageSize = 12;

  const [opnameOpen, setOpnameOpen] = React.useState(false);
  const [selectedProduct, setSelectedProduct] = React.useState<any>(null);
  const [physicalStock, setPhysicalStock] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (isReady && currentUser?.storeId) {
      fetchProducts();
      fetchHistory();
    }
  }, [currentUser, isReady]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/products?storeId=${currentUser?.storeId}`);
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/stock-logs');
      if (res.ok) {
        const data = await res.json();
        const userHistory = data.filter((log: any) => log.user_id === currentUser?.id && log.type === 'adjustment');
        setHistory(userHistory);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleOpenOpname = (prod: any) => {
    setSelectedProduct(prod);
    setPhysicalStock(prod.current_stock.toString());
    setOpnameOpen(true);
  };

  const currentStock = selectedProduct ? Number(selectedProduct.current_stock) : 0;
  const countedStock = Number(physicalStock) || 0;
  const discrepancy = countedStock - currentStock;

  const handleOpnameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    
    if (discrepancy === 0) {
      toast({ title: "Tidak Ada Selisih", description: "Stok fisik sama dengan stok sistem. Tidak ada log yang dicatat." });
      setOpnameOpen(false);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/stock-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: selectedProduct.id,
          user_id: currentUser?.id,
          type: "adjustment",
          quantity_change: discrepancy,
          reference_id: `OPNAME-${Date.now()}`
        })
      });

      if (!res.ok) throw new Error("Gagal menyimpan data opname");
      
      toast({ 
        title: "Opname Berhasil", 
        description: `Stok ${selectedProduct.name} disesuaikan. Selisih: ${discrepancy > 0 ? '+' : ''}${discrepancy}` 
      });
      fetchProducts();
      fetchHistory();
      setOpnameOpen(false);
    } catch (error: any) {
      toast({ title: "Gagal Opname", description: error.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = products.filter(p => p.name.toLowerCase().includes(query.toLowerCase()) || p.sku?.toLowerCase().includes(query.toLowerCase()));
  const totalPages = Math.ceil(filtered.length / pageSize);
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  if (!isReady) return null;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 p-8 bg-sky-600 rounded-[32px] text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="relative z-10 flex items-center gap-4">
           <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
             <ClipboardCheck className="w-8 h-8 text-white" />
           </div>
           <div>
             <h1 className="text-3xl font-black tracking-tight">Audit & Stock Opname</h1>
             <p className="text-sky-100 font-medium mt-1">Lakukan penyelarasan stok fisik dan sistem untuk cabang {currentUser?.branch}</p>
           </div>
        </div>
      </header>

      <Card className="rounded-[32px] border-none shadow-panel bg-white/80 backdrop-blur-xl overflow-hidden">
        <Tabs defaultValue="audit" className="w-full">
          <CardHeader className="p-8 border-b border-slate-100 bg-white/50 space-y-6">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              <TabsList className="bg-slate-100/80 p-1.5 rounded-2xl">
                 <TabsTrigger value="audit" className="rounded-xl font-bold px-6 py-2.5 data-[state=active]:bg-white data-[state=active]:shadow-sm">Pemeriksaan Fisik</TabsTrigger>
                 <TabsTrigger value="history" className="rounded-xl font-bold px-6 py-2.5 data-[state=active]:bg-white data-[state=active]:shadow-sm">Riwayat Saya</TabsTrigger>
              </TabsList>
              
              <div className="flex gap-3 w-full md:w-auto">
                <div className="relative w-full md:w-72">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input 
                    placeholder="Cari produk..." 
                    value={query} 
                    onChange={(e) => { setQuery(e.target.value); setPage(1); }}
                    className="h-12 pl-11 bg-white border-slate-200 rounded-xl text-slate-900 font-medium focus:ring-sky-500 shadow-sm"
                  />
                </div>
                <Button onClick={() => { fetchProducts(); fetchHistory(); }} variant="outline" className="h-12 px-4 rounded-xl text-slate-600 font-bold border-slate-200 shadow-sm hover:bg-slate-50 shrink-0">
                   <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
                </Button>
              </div>
            </div>
          </CardHeader>
          
          <TabsContent value="audit" className="p-8 outline-none">
            {loading ? (
             <div className="flex justify-center items-center h-64">
               <Loader2 className="w-10 h-10 text-sky-500 animate-spin" />
             </div>
          ) : paged.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
               {paged.map((prod) => (
                 <div 
                   key={prod.id} 
                   className="group relative bg-white border border-slate-100 p-6 rounded-3xl transition-all duration-300 hover:shadow-xl hover:border-sky-200 cursor-pointer overflow-hidden layout-gpu"
                   onClick={() => handleOpenOpname(prod)}
                 >
                   <div className="absolute top-0 right-0 w-24 h-24 bg-sky-50 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-125 duration-500 ease-out" />
                   
                   <div className="relative z-10">
                     <p className="text-[10px] font-black uppercase text-sky-600 tracking-widest">{prod.sku}</p>
                     <h3 className="text-lg font-black text-slate-900 mt-1 mb-4 group-hover:text-sky-600 transition-colors line-clamp-2">{prod.name}</h3>
                     
                     <div className="flex items-end justify-between mt-auto">
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Stok Sistem</p>
                          <div className="flex items-center gap-2">
                            <span className="text-3xl font-black text-slate-900 leading-none">{prod.current_stock}</span>
                            <span className="text-xs font-bold text-slate-500">Unit</span>
                          </div>
                        </div>
                        <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center group-hover:bg-sky-500 group-hover:text-white text-slate-400 transition-colors">
                           <Box className="w-5 h-5" />
                        </div>
                     </div>
                   </div>
                 </div>
               ))}
            </div>
          ) : (
            <div className="text-center py-24">
              <Box className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-slate-900">Tidak ada produk ditemukan</h3>
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-10">
              <CustomPagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
            </div>
          )}
        </TabsContent>

        <TabsContent value="history" className="p-8 outline-none animate-in fade-in slide-in-from-bottom-4 duration-500">
           <div className="rounded-3xl border border-slate-100 overflow-hidden bg-slate-50/50">
             <Table>
               <TableHeader className="bg-slate-50">
                 <TableRow className="border-slate-100 hover:bg-transparent">
                   <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px] h-14 pl-8">WAKTU</TableHead>
                   <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px] h-14">PRODUK</TableHead>
                   <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px] h-14">PENYESUAIAN</TableHead>
                   <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px] h-14">REFERENSI</TableHead>
                 </TableRow>
               </TableHeader>
               <TableBody>
                 {history.length > 0 ? (
                   history.map((log) => (
                     <TableRow key={log.id} className="border-slate-100 bg-white hover:bg-slate-50/50 transition-colors">
                       <TableCell className="font-medium text-slate-500 pl-8">{new Date(log.created_at).toLocaleString('id-ID')}</TableCell>
                       <TableCell className="font-bold text-slate-900">{log.product?.name}</TableCell>
                       <TableCell>
                         <Badge variant="outline" className={cn("rounded-lg px-2 font-bold uppercase text-[10px]", log.quantity_change > 0 ? "bg-emerald-50 text-emerald-600 border-emerald-200" : "bg-red-50 text-red-600 border-red-200")}>
                           {log.quantity_change > 0 ? '+' : ''}{log.quantity_change}
                         </Badge>
                       </TableCell>
                       <TableCell className="font-mono text-xs text-slate-400">{log.reference_id}</TableCell>
                     </TableRow>
                   ))
                 ) : (
                   <TableRow>
                     <TableCell colSpan={4} className="h-40 text-center text-slate-400 font-medium">
                       Belum ada riwayat opname yang Anda lakukan.
                     </TableCell>
                   </TableRow>
                 )}
               </TableBody>
             </Table>
           </div>
        </TabsContent>
        </Tabs>
      </Card>

      <Dialog open={opnameOpen} onOpenChange={setOpnameOpen}>
        <DialogContent className="max-w-md rounded-[32px] p-0 overflow-hidden border-none shadow-2xl">
          <form onSubmit={handleOpnameSubmit}>
             <div className="bg-sky-600 p-8 text-white relative">
               <DialogHeader>
                 <DialogTitle className="text-2xl font-black tracking-tight">{selectedProduct?.name}</DialogTitle>
                 <DialogDescription className="text-sky-100 font-medium">SKU: {selectedProduct?.sku}</DialogDescription>
               </DialogHeader>
             </div>
             
             <div className="p-8 space-y-8 bg-white">
                <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-50 border border-slate-100">
                   <div>
                     <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Stok Sistem Saat Ini</p>
                     <p className="text-4xl font-black text-slate-900">{currentStock}</p>
                   </div>
                   <Box className="w-10 h-10 text-slate-300" />
                </div>
                
                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Hasil Perhitungan Fisik</label>
                  <Input 
                    type="number"
                    min="0"
                    required
                    value={physicalStock}
                    onChange={(e) => setPhysicalStock(e.target.value)}
                    className="h-16 text-center text-3xl font-black bg-white border-2 border-slate-200 rounded-2xl focus:border-sky-500 focus:ring-sky-500 transition-all"
                  />
                </div>

                {physicalStock !== "" && discrepancy !== 0 && (
                   <div className={cn(
                     "flex items-center justify-between p-4 rounded-2xl border",
                     discrepancy > 0 ? "bg-emerald-50 border-emerald-100 text-emerald-700" : "bg-red-50 border-red-100 text-red-700"
                   )}>
                      <div className="flex items-center gap-2">
                        {discrepancy > 0 ? <Plus className="w-5 h-5" /> : <Minus className="w-5 h-5" />}
                        <span className="font-bold text-sm">Selisih Opname</span>
                      </div>
                      <span className="text-xl font-black">{Math.abs(discrepancy)} Unit</span>
                   </div>
                )}
                
                {physicalStock !== "" && discrepancy === 0 && (
                   <div className="flex items-center justify-center p-4 rounded-2xl bg-slate-50 border border-slate-100 text-slate-500">
                      <span className="font-bold text-sm">Sesuai (Match)</span>
                   </div>
                )}
             </div>

             <DialogFooter className="bg-slate-50 p-6 flex gap-3">
               <Button type="button" variant="ghost" onClick={() => setOpnameOpen(false)} className="rounded-2xl h-14 px-6 text-slate-500 font-bold">Batal</Button>
               <Button type="submit" disabled={submitting || physicalStock === ""} className="flex-1 rounded-2xl h-14 bg-slate-900 hover:bg-sky-600 text-white font-black shadow-lg transition-all">
                 {submitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
                 SIMPAN AUDIT
               </Button>
             </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
