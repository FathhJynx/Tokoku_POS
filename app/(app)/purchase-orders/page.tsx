"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";
import { 
  Plus, 
  Search, 
  Truck, 
  ClipboardList, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  ChevronRight, 
  Trash2, 
  Loader2,
  Package,
  ArrowDownCircle,
  AlertCircle
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppState } from "@/components/providers/app-provider";

export default function PurchaseOrdersPage() {
  const [pos, setPos] = React.useState<any[]>([]);
  const [suppliers, setSuppliers] = React.useState<any[]>([]);
  const [products, setProducts] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [isProcessing, setIsProcessing] = React.useState(false);
  const { toast } = useToast();
  const { currentUser } = useAppState();

  const [activeTab, setActiveTab] = React.useState<"list" | "create">("list");
  
  // Create PO States
  const [selectedSupplier, setSelectedSupplier] = React.useState("");
  const [poItems, setPoItems] = React.useState<any[]>([]);
  const [productQuery, setProductQuery] = React.useState("");

  // Receive PO States
  const [isReceiveModalOpen, setIsReceiveModalOpen] = React.useState(false);
  const [currentPo, setCurrentPo] = React.useState<any>(null);
  const [receiveData, setReceiveData] = React.useState<any[]>([]);

  const fetchInitialData = async () => {
    if (!currentUser?.storeId) return;
    try {
      setLoading(true);
      const [posRes, supRes, prodRes] = await Promise.all([
        fetch(`/api/purchase-orders?storeId=${currentUser.storeId}`),
        fetch(`/api/suppliers?storeId=${currentUser.storeId}`),
        fetch(`/api/products?storeId=${currentUser.storeId}`)
      ]);
      
      if (posRes.ok) setPos(await posRes.json());
      if (supRes.ok) setSuppliers(await supRes.json());
      if (prodRes.ok) setProducts(await prodRes.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchInitialData();
  }, []);

  const addProductToPo = (product: any) => {
    if (poItems.find(i => i.product_id === product.id)) {
      toast({ title: "Produk sudah ada di daftar" });
      return;
    }
    setPoItems([...poItems, { 
      product_id: product.id, 
      name: product.name, 
      sku: product.sku,
      quantity: 1, 
      unit_cost: Number(product.purchase_price) || 0 
    }]);
    setProductQuery("");
  };

  const removeProductFromPo = (productId: number) => {
    setPoItems(poItems.filter(i => i.product_id !== productId));
  };

  const handleCreatePo = async () => {
    if (!selectedSupplier || poItems.length === 0) {
      toast({ title: "Lengkapi data PO", description: "Pilih supplier dan tambahkan setidaknya satu produk.", variant: "destructive" });
      return;
    }

    try {
      setIsProcessing(true);
      const res = await fetch('/api/purchase-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          store_id: currentUser?.storeId,
          supplier_id: selectedSupplier,
          items: poItems
        })
      });

      if (res.ok) {
        toast({ title: "Purchase Order Berhasil Dibuat" });
        setPoItems([]);
        setSelectedSupplier("");
        setActiveTab("list");
        fetchInitialData();
      }
    } catch (e) {
      toast({ title: "Gagal membuat PO", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  const openReceiveModal = (po: any) => {
    setCurrentPo(po);
    setReceiveData(po.po_items.map((i: any) => ({
      product_id: i.product_id,
      name: i.product.name,
      ordered: i.quantity,
      current_received: i.received_quantity,
      increment: i.quantity - i.received_quantity
    })));
    setIsReceiveModalOpen(true);
  };

  const handleReceivePo = async () => {
    try {
      setIsProcessing(true);
      const res = await fetch(`/api/purchase-orders/${currentPo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          store_id: currentUser?.storeId,
          status: 'closed', // Automatically close for simplicity, or we can add 'partial' logic
          user_id: currentUser?.id,
          received_items: receiveData
        })
      });

      if (res.ok) {
        toast({ title: "Barang diterima & Stok diperbarui" });
        setIsReceiveModalOpen(false);
        fetchInitialData();
      }
    } catch (e) {
      toast({ title: "Gagal menerima barang", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'open': return <Badge variant="outline" className="border-sky-500 text-sky-600 bg-sky-50 lowercase px-3 py-1 rounded-full font-bold">Terbuka</Badge>;
      case 'partial': return <Badge variant="outline" className="border-amber-500 text-amber-600 bg-amber-50 lowercase px-3 py-1 rounded-full font-bold">Parsial</Badge>;
      case 'closed': return <Badge variant="outline" className="border-emerald-500 text-emerald-600 bg-emerald-50 lowercase px-3 py-1 rounded-full font-bold">Selesai</Badge>;
      case 'cancelled': return <Badge variant="outline" className="border-red-500 text-red-600 bg-red-50 lowercase px-3 py-1 rounded-full font-bold">Dibatalkan</Badge>;
      default: return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Tab Switcher */}
      <div className="flex bg-white/50 backdrop-blur-xl p-1.5 rounded-2xl border border-white/70 shadow-panel w-fit">
        <Button 
          variant={activeTab === "list" ? "default" : "ghost"} 
          onClick={() => setActiveTab("list")}
          className="rounded-xl h-10 px-8"
        >
          Riwayat PO
        </Button>
        <Button 
          variant={activeTab === "create" ? "default" : "ghost"} 
          onClick={() => setActiveTab("create")}
          className="rounded-xl h-10 px-8"
        >
          Buat PO Baru
        </Button>
      </div>

      {activeTab === "list" ? (
        <div className="grid gap-4">
          {loading ? (
             Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-[28px]" />)
          ) : pos.length === 0 ? (
            <div className="py-24 text-center text-slate-400 border-2 border-dashed rounded-[40px] border-slate-200 bg-white/50">
               <ClipboardList className="w-16 h-16 mx-auto mb-4 opacity-10" />
               <p className="text-lg font-medium">Belum ada Purchase Order.</p>
               <p className="text-sm">Klik 'Buat PO Baru' untuk memesan stok barang.</p>
            </div>
          ) : (
            pos.map((po) => (
              <Card key={po.id} className="border-white/70 bg-white/90 rounded-[28px] overflow-hidden hover:shadow-xl transition-all group">
                <div className="flex flex-col md:flex-row">
                  <div className="p-6 md:w-1/4 border-b md:border-b-0 md:border-r border-slate-100 flex flex-col justify-center bg-slate-50/50">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">ID PESANAN</p>
                    <h3 className="text-lg font-black text-slate-900">#PO-{po.id.toString().padStart(5, '0')}</h3>
                    <div className="mt-4">
                      {getStatusBadge(po.status)}
                    </div>
                  </div>
                  <div className="p-6 flex-1 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center">
                          <Truck className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">Supplier</p>
                          <p className="font-bold text-slate-800">{po.supplier?.name || "Unknown"}</p>
                        </div>
                      </div>
                      <div className="flex gap-6">
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">Total Biaya</p>
                          <p className="font-black text-slate-900">Rp{Number(po.total_cost).toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">Tanggal</p>
                          <p className="text-sm font-medium text-slate-600">{new Date(po.created_at).toLocaleDateString()}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex flex-col gap-2 min-w-[150px]">
                      {['open', 'partial'].includes(po.status) && (
                        <Button className="rounded-xl h-11 bg-slate-950 font-bold" onClick={() => openReceiveModal(po)}>
                          <ArrowDownCircle className="h-4 w-4 mr-2" />
                          Terima Barang
                        </Button>
                      )}
                      <Button variant="outline" className="rounded-xl h-11 border-slate-200">
                        Lihat Detail
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      ) : (
        <div className="grid lg:grid-cols-[1fr_0.4fr] gap-6 animate-in slide-in-from-bottom-4 duration-500">
          <Card className="border-white/70 bg-white/90 rounded-[28px] overflow-hidden shadow-panel">
            <CardHeader className="bg-slate-900 text-white p-8">
               <CardTitle className="text-2xl font-bold">Keranjang Pengadaan</CardTitle>
               <CardDescription className="text-slate-400">Pilih item yang ingin dipesan ulang ke supplier.</CardDescription>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
               <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="font-bold">Pilih Supplier Mitra</Label>
                    <select 
                      className="w-full h-12 rounded-xl border border-slate-200 bg-slate-50 px-4 focus:ring-2 focus:ring-slate-900 outline-none"
                      value={selectedSupplier}
                      onChange={(e) => setSelectedSupplier(e.target.value)}
                    >
                      <option value="">-- Pilih Distributor --</option>
                      {suppliers.map(s => <option key={s.id} value={s.id}>{s.name} ({s.contact_person})</option>)}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label className="font-bold text-slate-700">Cari Produk</Label>
                    <div className="relative">
                      <Search className="absolute left-4 top-3.5 h-4 w-4 text-slate-400" />
                      <Input 
                        placeholder="Ketik nama atau SKU produk..." 
                        className="h-12 pl-11 rounded-xl bg-slate-50 border-slate-200"
                        value={productQuery}
                        onChange={(e) => setProductQuery(e.target.value)}
                      />
                      {productQuery && (
                        <div className="absolute top-full left-0 w-full mt-2 bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 overflow-hidden">
                           <ScrollArea className="h-64">
                              <div className="p-2 space-y-1">
                                 {products.filter(p => p.name.toLowerCase().includes(productQuery.toLowerCase()) || p.sku.toLowerCase().includes(productQuery.toLowerCase())).map(p => (
                                   <button 
                                      key={p.id} 
                                      className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 text-left transition-colors"
                                      onClick={() => addProductToPo(p)}
                                    >
                                      <div>
                                        <p className="font-bold text-sm text-slate-800">{p.name}</p>
                                        <p className="text-[10px] text-slate-400 font-mono italic">SKU: {p.sku} | Stok: {p.current_stock}</p>
                                      </div>
                                      <Plus className="h-4 w-4 text-slate-300" />
                                   </button>
                                 ))}
                              </div>
                           </ScrollArea>
                        </div>
                      )}
                    </div>
                  </div>
               </div>

               <div className="mt-8">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 min-h-[200px]">
                     {poItems.length === 0 ? (
                       <div className="h-[200px] flex flex-col items-center justify-center text-slate-300">
                          <Package className="w-12 h-12 mb-2 opacity-20" />
                          <p className="text-sm font-medium">Daftar pesanan masih kosong.</p>
                       </div>
                     ) : (
                       <div className="space-y-3">
                         {poItems.map((item) => (
                           <div key={item.product_id} className="flex flex-col md:flex-row gap-4 p-4 bg-white rounded-xl border border-slate-200 shadow-sm animate-in zoom-in-95 duration-200">
                             <div className="flex-1">
                               <p className="font-bold text-slate-900">{item.name}</p>
                               <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded font-mono text-slate-400">{item.sku}</span>
                             </div>
                             <div className="grid grid-cols-2 md:w-72 gap-3">
                               <div className="space-y-1">
                                 <label className="text-[9px] font-bold text-slate-400 uppercase">Jumlah</label>
                                 <Input 
                                   type="number" 
                                   value={item.quantity} 
                                   className="h-9 rounded-lg"
                                   onFocus={(e) => e.target.select()}
                                   onChange={(e) => setPoItems(poItems.map(i => i.product_id === item.product_id ? { ...i, quantity: Number(e.target.value) } : i))}
                                 />
                               </div>
                               <div className="space-y-1">
                                 <label className="text-[9px] font-bold text-slate-400 uppercase">Harga Satuan (Beli)</label>
                                 <Input 
                                   type="number" 
                                   value={item.unit_cost} 
                                   className="h-9 rounded-lg"
                                   onFocus={(e) => e.target.select()}
                                   onChange={(e) => setPoItems(poItems.map(i => i.product_id === item.product_id ? { ...i, unit_cost: Number(e.target.value) } : i))}
                                 />
                               </div>
                             </div>
                             <button className="p-2 text-red-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" onClick={() => removeProductFromPo(item.product_id)}>
                               <Trash2 className="h-5 w-5" />
                             </button>
                           </div>
                         ))}
                       </div>
                     )}
                  </div>
               </div>
            </CardContent>
          </Card>

          <Card className="border-none bg-slate-950 text-white shadow-2xl rounded-[28px] h-fit sticky top-6">
            <div className="p-6 border-b border-white/10 bg-sky-500/10">
              <CardTitle className="flex items-center gap-2 text-xl">
                <ClipboardList className="h-5 w-5 text-sky-400" />
                Ringkasan PO
              </CardTitle>
            </div>
            <CardContent className="p-8 space-y-6">
               <div className="space-y-4">
                 <div className="flex justify-between items-center text-slate-400 text-sm">
                   <span>Jumlah Item</span>
                   <span className="font-bold text-white">{poItems.length} Produk</span>
                 </div>
                 <div className="flex justify-between items-center text-slate-400 text-sm">
                   <span>Total Quantity</span>
                   <span className="font-bold text-white">{poItems.reduce((acc, i) => acc + i.quantity, 0)} Pcs</span>
                 </div>
                 <div className="h-px bg-white/10 w-full" />
                 <div className="space-y-1">
                   <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">ESTIMASI TOTAL TAGIHAN</p>
                   <h2 className="text-3xl font-black text-sky-400">
                     Rp{poItems.reduce((acc, i) => acc + (i.quantity * i.unit_cost), 0).toLocaleString()}
                   </h2>
                 </div>
               </div>

               <Button 
                disabled={isProcessing || poItems.length === 0 || !selectedSupplier} 
                onClick={handleCreatePo}
                className="w-full h-14 bg-sky-500 hover:bg-sky-600 font-black text-lg rounded-2xl shadow-lg shadow-sky-500/20"
               >
                 {isProcessing && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                 BUAT PO SEKARANG
               </Button>
               
               <p className="text-[10px] text-center text-slate-500 italic">
                 Purchase Order akan disimpan dengan status 'OPEN'. Stok akan bertambah hanya setelah barang dikonfirmasi telah diterima.
               </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Receive PO Modal */}
      <Dialog open={isReceiveModalOpen} onOpenChange={setIsReceiveModalOpen}>
        <DialogContent className="max-w-2xl rounded-[40px] p-0 overflow-hidden border-none shadow-2xl">
           <div className="bg-slate-900 p-8 text-white relative">
             <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
             <DialogHeader>
               <DialogTitle className="text-2xl font-bold flex items-center gap-2">
                 <Package className="h-6 w-6 text-sky-400" />
                 Konfirmasi Penerimaan Barang
               </DialogTitle>
               <DialogDescription className="text-slate-400 italic">PO-{currentPo?.id.toString().padStart(5, '0')} - {currentPo?.supplier?.name}</DialogDescription>
             </DialogHeader>
           </div>
           
           <div className="p-8 bg-white max-h-[60vh] overflow-y-auto">
             <div className="space-y-4">
                <div className="flex items-center gap-2 text-amber-600 bg-amber-50 p-4 rounded-2xl text-xs font-bold border border-amber-100">
                  <AlertCircle className="h-4 w-4" />
                  STOK PRODUK AKAN OTOMATIS BERTAMBAH SESUAI JUMLAH YANG DITERIMA.
                </div>
                
                <div className="space-y-3">
                  {receiveData.map((item, idx) => (
                    <div key={item.product_id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-4">
                      <div className="flex-1">
                        <p className="font-bold text-slate-900 text-sm">{item.name}</p>
                        <p className="text-[10px] text-slate-500">Dipesan: {item.ordered} | Diterima: {item.current_received}</p>
                      </div>
                      <div className="w-32 space-y-1">
                        <label className="text-[9px] font-bold text-slate-400 uppercase">Terima Baru</label>
                        <Input 
                          type="number" 
                          value={item.increment}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => {
                            const newVal = Number(e.target.value);
                            setReceiveData(receiveData.map((it, i) => i === idx ? { ...it, increment: newVal } : it));
                          }}
                          className="h-10 rounded-xl bg-white text-center font-bold"
                        />
                      </div>
                    </div>
                  ))}
                </div>
             </div>
           </div>

           <DialogFooter className="p-8 bg-slate-50 flex gap-3">
             <Button variant="ghost" className="rounded-xl h-12" onClick={() => setIsReceiveModalOpen(false)}>Batal</Button>
             <Button disabled={isProcessing} className="flex-1 h-12 bg-slate-950 rounded-xl font-bold gap-2" onClick={handleReceivePo}>
                {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                KONFIRMASI PENERIMAAN
             </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
