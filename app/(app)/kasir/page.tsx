"use client";

import * as React from "react";
import { 
  Banknote, 
  CircleSlash2, 
  Search, 
  ShieldAlert, 
  ShoppingBasket, 
  TimerReset, 
  Printer, 
  CheckCircle2, 
  Loader2,
  Wallet,
  ArrowRightLeft,
  ClipboardCheck
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { useAppState } from "@/components/providers/app-provider";
import { StockOpnameDialog } from "@/components/domain/stock-opname-dialog";

export default function KasirPage() {
  const { currentUser, isReady } = useAppState();
  const { toast } = useToast();
  
  const [cart, setCart] = React.useState<any[]>([]);
  const [query, setQuery] = React.useState("");
  const [products, setProducts] = React.useState<any[]>([]);
  const [shiftOpen, setShiftOpen] = React.useState(false);
  const [balanceData, setBalanceData] = React.useState<any>(null);
  const [showCashLogModal, setShowCashLogModal] = React.useState(false);
  const [cashLogForm, setCashLogForm] = React.useState({ amount: "", description: "", type: "out" });
  const [activeShift, setActiveShift] = React.useState<any>(null);

  // Stock Opname States
  const [showOpname, setShowOpname] = React.useState(false);
  const [selectedProduct, setSelectedProduct] = React.useState<any>(null);

  const [showManagerOverride, setShowManagerOverride] = React.useState(false);
  const [showPayment, setShowPayment] = React.useState(false);
  const [showShiftModal, setShowShiftModal] = React.useState(false);
  const [shiftCashInput, setShiftCashInput] = React.useState("");
  const [lastSale, setLastSale] = React.useState<any>(null);
  const [showReceipt, setShowReceipt] = React.useState(false);
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [paymentMethod, setPaymentMethod] = React.useState<string>("cash");
  const [amountPaid, setAmountPaid] = React.useState<string>("");
  const searchRef = React.useRef<HTMLInputElement>(null);

  const fetchBalance = React.useCallback(async () => {
    if (!currentUser?.id) return;
    try {
      const res = await fetch(`/api/shifts/active/balance?userId=${currentUser.id}`);
      if (res.ok) {
        const data = await res.json();
        setBalanceData(data);
      }
    } catch (e) {}
  }, [currentUser?.id]);

  const loadActiveShift = React.useCallback(async () => {
    if (!currentUser?.id) return;
    try {
      const res = await fetch(`/api/shifts/active?userId=${currentUser.id}`);
      if (res.ok) {
        const data = await res.json();
        if (data) {
          setActiveShift(data);
          setShiftOpen(true);
          fetchBalance(); // Fetch balance once shift is confirmed open
        }
      }
    } catch (e) {}
  }, [currentUser?.id, fetchBalance]);

  const loadProducts = React.useCallback(async () => {
    if (!currentUser?.storeId) return;
    try {
      const res = await fetch(`/api/products?storeId=${currentUser.storeId}`);
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch(e) {}
  }, [currentUser?.storeId]);

  React.useEffect(() => {
    if (isReady && currentUser?.id) {
      loadActiveShift();
      loadProducts();
    }
    searchRef.current?.focus();
  }, [isReady, currentUser?.id, loadProducts, loadActiveShift]);

  const addToCart = (product: any, qty: number = 1) => {
    if (!shiftOpen) {
      toast({ title: "Shift belum dibuka", description: "Buka shift terlebih dahulu sebelum transaksi.", variant: "destructive" });
      return;
    }

    const existing = cart.find((item) => item.id === product.id);
    const currentQty = existing ? existing.quantity : 0;
    const newQty = currentQty + qty;

    if (newQty > product.current_stock) {
      toast({ 
        title: "Stok tidak mencukupi", 
        description: `Stok ${product.name} hanya ${product.current_stock}.`, 
        variant: "destructive" 
      });
      return;
    }

    if (existing) {
      setCart((current) => current.map((item) => (item.id === product.id ? { ...item, quantity: newQty } : item)));
    } else {
      setCart((current) => [...current, { ...product, quantity: qty }]);
    }
  };

  const handleSearchKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      const val = query.trim();
      if (!val) return;
      
      const [sku, qtyStr] = val.includes("*") ? val.split("*") : [val, "1"];
      const qty = Math.max(1, parseInt(qtyStr) || 1);

      const product = products.find(p => p.sku.toLowerCase() === sku.toLowerCase());
      if (product) {
        addToCart(product, qty);
        setQuery(""); 
      }
    }
  };

  const subtotal = cart.reduce((sum, item) => sum + Number(item.selling_price) * item.quantity, 0);
  const tax = Math.round(subtotal * 0.11);
  const total = subtotal + tax;
  const change = Number(amountPaid) > total ? Number(amountPaid) - total : 0;

  const handleProcessPayment = async () => {
    if (paymentMethod === "cash" && Number(amountPaid) < total) {
      toast({ title: "Pembayaran kurang", description: "Jumlah uang tunai tidak mencukupi total tagihan.", variant: "destructive" });
      return;
    }

    try {
      setIsProcessing(true);
      const res = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          store_id: currentUser?.storeId,
          shift_id: activeShift?.id, 
          user_id: currentUser?.id,
          total_amount: total,
          payment_method: paymentMethod,
          items: cart.map(i => ({ product_id: i.id, quantity: i.quantity, unit_price: i.selling_price }))
        })
      });

      if (res.ok) {
        const saleData = await res.json();
        setLastSale({
          ...saleData,
          items: [...cart],
          total_pay: total,
          amount_received: Number(amountPaid) || total,
          change: change,
          payment_method: paymentMethod,
          date: new Date().toLocaleString("id-ID")
        });
        
        setShowPayment(false);
        setCart([]);
        setAmountPaid("");
        loadProducts(); 
        fetchBalance(); // Refresh balance after sale
        setShowReceipt(true);
      }
    } catch(e) {
      toast({ title: "Gagal memproses transaksi", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCashLog = async () => {
    if (!cashLogForm.amount || !cashLogForm.description) return;
    try {
      setIsProcessing(true);
      const res = await fetch(`/api/shifts/${activeShift?.id}/cash-logs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cashLogForm)
      });

      if (res.ok) {
        toast({ title: cashLogForm.type === 'in' ? "Modal ditambahkan!" : "Pengeluaran dicatat!" });
        setShowCashLogModal(false);
        setCashLogForm({ amount: "", description: "", type: "out" });
        fetchBalance();
      }
    } catch (e) {
      toast({ title: "Gagal memproses data kas", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
      <section className="space-y-4">
        {shiftOpen && balanceData && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-slate-950 border-white/10 text-white p-5 rounded-3xl overflow-hidden relative group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/10 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-sky-500/20 transition-colors" />
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center">
                  <Wallet className="w-4 h-4 text-sky-400" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Uang di Laci (Kas)</span>
                  <span className="text-[8px] text-slate-600">Modal + Penjualan Tunai</span>
                </div>
              </div>
              <h4 className="text-2xl font-black text-sky-400">Rp{(balanceData.current_balance || 0).toLocaleString()}</h4>
            </Card>
            <Card className="bg-white border-slate-200 p-5 rounded-3xl shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center">
                   <ArrowRightLeft className="w-4 h-4 text-emerald-500" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Total Kas Masuk</span>
              </div>
              <h4 className="text-2xl font-black text-slate-900">Rp{((balanceData.total_cash_sales || 0) + (balanceData.total_cash_in || 0)).toLocaleString()}</h4>
            </Card>
            <Card className="bg-white border-slate-200 p-5 rounded-3xl shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center">
                   <ArrowRightLeft className="w-4 h-4 text-red-500" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Total Kas Keluar</span>
              </div>
              <h4 className="text-2xl font-black text-slate-900">Rp{(balanceData.total_cash_out || 0).toLocaleString()}</h4>
            </Card>
          </div>
        )}

        <Card className="border-white/70 bg-white/90 shadow-panel">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="text-2xl font-bold">Terminal Kasir</CardTitle>
              <CardDescription>Cabang: {currentUser?.branch}</CardDescription>
            </div>
            <div className="flex gap-2">
              {shiftOpen && (
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    className="rounded-xl border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                    onClick={() => {
                      setCashLogForm({ amount: "", description: "", type: "in" });
                      setShowCashLogModal(true);
                    }}
                  >
                    <Banknote className="h-4 w-4 mr-2" />
                    Kas Masuk
                  </Button>
                  <Button 
                    variant="outline" 
                    className="rounded-xl border-red-200 text-red-600 hover:bg-red-50"
                    onClick={() => {
                      setCashLogForm({ amount: "", description: "", type: "out" });
                      setShowCashLogModal(true);
                    }}
                  >
                    <ArrowRightLeft className="h-4 w-4 mr-2" />
                    Kas Keluar
                  </Button>
                </div>
              )}
              <Button 
                variant="outline" 
                className="rounded-xl border-sky-200 text-sky-700 hover:bg-sky-50"
                onClick={() => window.location.href = '/inventaris'}
              >
                <ClipboardCheck className="h-4 w-4 mr-2" />
                Audit Stok
              </Button>
              <Button variant={shiftOpen ? "destructive" : "default"} onClick={() => setShowShiftModal(true)} className="rounded-xl px-6">
                <TimerReset className="h-4 w-4 mr-2" />
                {shiftOpen ? "Tutup Shift" : "Buka Shift"}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
              <Input
                ref={searchRef}
                placeholder="Scan Barcode atau ketik nama produk..."
                className="h-12 pl-10 rounded-xl bg-slate-50 border-slate-200 text-lg"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleSearchKeyPress}
              />
            </div>

            <ScrollArea className="h-[500px] border rounded-2xl p-4 bg-slate-50/50">
              <div className="grid gap-3 sm:grid-cols-2">
                {products.filter(p => !query || p.name.toLowerCase().includes(query.toLowerCase()) || p.sku.toLowerCase().includes(query.toLowerCase())).map((product) => (
                  <div key={product.id} className="relative group">
                    <button
                      disabled={!shiftOpen || product.current_stock <= 0}
                      className="w-full flex flex-col p-4 rounded-xl border bg-white hover:border-sky-500 hover:shadow-md transition-all disabled:opacity-50 text-left"
                      onClick={() => addToCart(product, 1)}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <p className="font-bold text-slate-900 group-hover:text-sky-600 transition-colors uppercase text-sm tracking-tight pr-8">{product.name}</p>
                        <Badge variant={product.current_stock <= 5 ? "danger" : "outline"}>{product.current_stock}</Badge>
                      </div>
                      <div className="flex justify-between items-end mt-auto">
                        <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded font-mono text-slate-500">{product.sku}</span>
                        <span className="font-bold text-sky-600">Rp{Number(product.selling_price).toLocaleString()}</span>
                      </div>
                    </button>
                    
                    {/* Stock Opname Trigger Button */}
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="absolute top-2 right-2 h-8 w-8 rounded-full bg-slate-100/50 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-sky-100 hover:text-sky-600"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedProduct(product);
                        setShowOpname(true);
                      }}
                      title="Stock Opname"
                    >
                      <ClipboardCheck className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <Card className="border-none bg-slate-950 text-white shadow-2xl rounded-3xl overflow-hidden">
          <div className="bg-sky-500/10 p-6 border-b border-white/10">
            <CardTitle className="flex items-center gap-2 text-xl">
              <ShoppingBasket className="h-5 w-5 text-sky-400" />
              Keranjang Belanja
            </CardTitle>
          </div>
          <CardContent className="p-6">
            <ScrollArea className="h-[300px] mb-6">
              <div className="space-y-3">
                {cart.map((item) => (
                  <div key={item.id} className="flex justify-between items-center group">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{item.name}</p>
                      <p className="text-xs text-slate-400">{item.quantity} x Rp{Number(item.selling_price).toLocaleString()}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-bold text-sm">Rp{(item.quantity * Number(item.selling_price)).toLocaleString()}</span>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-red-400" onClick={() => setCart(cart.filter(c => c.id !== item.id))}>
                        <CircleSlash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
            
            <div className="space-y-3 pt-4 border-t border-white/10 font-mono text-sm">
              <div className="flex justify-between text-slate-400">
                <span>SUBTOTAL</span>
                <span>Rp{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>PPN (11%)</span>
                <span>Rp{tax.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-2xl font-black text-sky-400 pt-2 border-t border-dashed border-white/20">
                <span>TOTAL</span>
                <span>Rp{total.toLocaleString()}</span>
              </div>
            </div>

            <Button disabled={!shiftOpen || cart.length === 0} onClick={() => setShowPayment(true)} className="w-full mt-8 h-14 bg-sky-500 hover:bg-sky-600 text-white font-bold text-lg rounded-2xl shadow-lg shadow-sky-500/20">
              LANJUT PEMBAYARAN (F2)
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Stock Opname Dialog */}
      <StockOpnameDialog 
        isOpen={showOpname}
        onClose={() => setShowOpname(false)}
        product={selectedProduct}
        onSuccess={() => loadProducts()}
        userId={currentUser?.id}
      />

      {/* Payment Modal with Cash/Change Logic */}
      <Dialog open={showPayment} onOpenChange={setShowPayment}>
        <DialogContent className="max-w-md rounded-3xl p-0 overflow-hidden">
          <div className="bg-slate-900 p-8 text-white">
            <DialogTitle className="text-2xl font-bold">Finalisasi Pembayaran</DialogTitle>
            <div className="mt-6 p-4 bg-white/5 rounded-2xl border border-white/10">
              <p className="text-slate-400 text-sm">Total yang harus dibayar</p>
              <h2 className="text-4xl font-black text-sky-400">Rp{total.toLocaleString()}</h2>
            </div>
          </div>
          
          <div className="p-8 space-y-6">
            <div className="grid grid-cols-3 gap-3">
              <Button variant={paymentMethod === "cash" ? "default" : "outline"} onClick={() => setPaymentMethod("cash")} className="h-12 rounded-xl">Tunai</Button>
              <Button variant={paymentMethod === "qris" ? "default" : "outline"} onClick={() => setPaymentMethod("qris")} className="h-12 rounded-xl">QRIS</Button>
              <Button variant={paymentMethod === "transfer" ? "default" : "outline"} onClick={() => setPaymentMethod("transfer")} className="h-12 rounded-xl">Transfer</Button>
            </div>

            {paymentMethod === "cash" && (
              <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                {balanceData && (
                  <div className={cn(
                    "px-4 py-2 rounded-xl flex justify-between items-center text-[10px] font-bold uppercase",
                    change > (balanceData.current_balance || 0) ? "bg-red-500/10 text-red-500 border border-red-500/20" : "bg-slate-100 text-slate-500"
                  )}>
                    <span>Kas di Laci :</span>
                    <span className={cn(change > (balanceData.current_balance || 0) ? "text-red-600" : "text-slate-900")}>
                      Rp{(balanceData.current_balance || 0).toLocaleString()}
                    </span>
                  </div>
                )}
                {balanceData && change > (balanceData.current_balance || 0) && (
                  <div className="flex items-center gap-2 p-3 bg-red-50 rounded-xl text-[10px] text-red-600 font-bold border border-red-100">
                    <ShieldAlert className="h-4 w-4" />
                    PERINGATAN: SALDO KAS TIDAK CUKUP UNTUK KEMBALIAN!
                  </div>
                )}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-600 flex items-center gap-2">
                    <Wallet className="h-4 w-4" /> Uang Tunai Diterima
                  </label>
                  <Input 
                    type="number" 
                    placeholder="Contoh: 100000" 
                    className="h-14 text-2xl font-bold bg-slate-50 border-slate-200 rounded-2xl" 
                    value={amountPaid}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => setAmountPaid(e.target.value)}
                    autoFocus
                  />
                </div>
                
                <div className="flex items-center justify-between p-4 bg-sky-50 rounded-2xl border border-sky-100 text-sky-900">
                  <div className="flex items-center gap-2 font-bold">
                    <ArrowRightLeft className="h-5 w-5" /> Kembalian
                  </div>
                  <span className="text-2xl font-black">Rp{change.toLocaleString()}</span>
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="p-8 pt-0 flex gap-3">
            <Button variant="ghost" onClick={() => setShowPayment(false)} className="flex-1 rounded-xl">Batal</Button>
            <Button disabled={isProcessing} onClick={handleProcessPayment} className="flex-[2] h-12 bg-slate-950 rounded-xl font-bold">
              {isProcessing && <Loader2 className="h-4 w-4 animate-spin mr-2" />} KONFIRMASI (ENTER)
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Structured Receipt Modal */}
      <Dialog open={showReceipt} onOpenChange={setShowReceipt}>
        <DialogContent className="max-w-[380px] p-0 rounded-3xl overflow-hidden border-none bg-slate-50">
          <div className="p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <DialogTitle className="text-2xl font-bold text-slate-900">Transaksi Sukses</DialogTitle>
              <DialogDescription className="text-slate-500 text-sm">Struk #TSX-{lastSale?.id?.toString().padStart(5, '0')} telah siap.</DialogDescription>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 font-mono text-xs space-y-4">
               <div className="text-center border-b pb-4 space-y-1">
                  <p className="font-black text-sm uppercase">TOKOKU POS</p>
                  <p>{currentUser?.branch}</p>
                  <p className="text-[10px] text-slate-400">{new Date().toLocaleString()}</p>
               </div>
               
               <div className="space-y-2 border-b pb-4">
                  {lastSale?.items.map((item: any, i: number) => (
                    <div key={i} className="flex justify-between items-start">
                      <span className="flex-1 mr-4">{item.name} x{item.quantity}</span>
                      <span className="font-bold">Rp{(item.quantity * Number(item.selling_price)).toLocaleString()}</span>
                    </div>
                  ))}
               </div>

               <div className="space-y-1 text-sm pt-2">
                  <div className="flex justify-between font-black">
                    <span>TOTAL</span>
                    <span>Rp{lastSale?.total_pay.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-500 text-xs">
                    <span>BAYAR ({lastSale?.payment_method.toUpperCase()})</span>
                    <span>Rp{lastSale?.amount_received.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sky-600 font-bold">
                    <span>KEMBALIAN</span>
                    <span>Rp{lastSale?.change.toLocaleString()}</span>
                  </div>
               </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" onClick={() => setShowReceipt(false)} className="rounded-xl h-12">Selesai</Button>
              <Button onClick={() => window.print()} className="rounded-xl h-12 bg-sky-600 hover:bg-sky-700">
                <Printer className="w-4 h-4 mr-2" /> Cetak Struk
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Shift Modal */}
      <Dialog open={showShiftModal} onOpenChange={setShowShiftModal}>
        <DialogContent className="max-w-md rounded-3xl p-8">
          <DialogHeader className="mb-6">
            <DialogTitle className="text-2xl font-bold">{shiftOpen ? "Tutup Ledger Shift" : "Buka Shift Baru"}</DialogTitle>
            <DialogDescription>
              {shiftOpen ? "Hitung uang tunai di laci sebelum menutup shift." : "Masukkan modal awal laci untuk pencatatan selisih kas."}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
             <div className="space-y-2">
               <label className="text-sm font-bold">{shiftOpen ? "Uang Fisik Dihitung" : "Modal Awal Laci"}</label>
               <Input 
                 type="number" 
                 placeholder="0" 
                 className="h-14 text-2xl font-bold bg-slate-50 border-slate-200 rounded-2xl text-center"
                 value={shiftCashInput}
                 onFocus={(e) => e.target.select()}
                 onChange={(e) => setShiftCashInput(e.target.value)}
                 autoFocus
               />
             </div>
          </div>

          <DialogFooter className="mt-8 gap-3 sm:flex-col">
            <Button 
                onClick={async () => {
                  try {
                    setIsProcessing(true);
                    if (shiftOpen) {
                      await fetch(`/api/shifts/${activeShift?.id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ actual_closing_balance: Number(shiftCashInput || 0) })
                      });
                      setShiftOpen(false);
                      setActiveShift(null);
                      toast({ title: "Shift ditutup dan disinkronkan." });
                    } else {
                      const res = await fetch('/api/shifts', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ store_id: currentUser?.storeId, user_id: currentUser?.id, opening_balance: Number(shiftCashInput || 0) })
                      });
                      const data = await res.json();
                      setActiveShift(data);
                      setShiftOpen(true);
                      toast({ title: "Shift berhasil dibuka. Selamat bertugas!" });
                    }
                    setShiftCashInput("");
                    setShowShiftModal(false);
                  } catch(e) {} finally { setIsProcessing(false); }
                }} 
                className="w-full h-12 bg-slate-900 rounded-xl"
                disabled={isProcessing}
            >
              {isProcessing && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              KONFIRMASI SEKARANG
            </Button>
            <Button variant="ghost" onClick={() => setShowShiftModal(false)} className="w-full rounded-xl">Batal</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cash Log Modal (In/Out) */}
      <Dialog open={showCashLogModal} onOpenChange={setShowCashLogModal}>
        <DialogContent className="max-w-md rounded-3xl p-8">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">
              {cashLogForm.type === 'in' ? 'Tambah Modal Tunai' : 'Catat Kas Keluar'}
            </DialogTitle>
            <DialogDescription>
              {cashLogForm.type === 'in' ? 'Catat jika ada penambahan modal/uang kecil di laci.' : 'Catat pengeluaran tunai dari laci selama shift ini.'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-bold">Jumlah Uang</label>
              <Input 
                type="number" 
                placeholder="0" 
                className="h-12 bg-slate-50 border-slate-200 rounded-xl"
                value={cashLogForm.amount}
                onChange={(e) => setCashLogForm({...cashLogForm, amount: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold">Keterangan</label>
              <Input 
                placeholder={cashLogForm.type === 'in' ? 'Contoh: Tukar uang kecil dari manager' : 'Contoh: Beli Air Mineral'} 
                className="h-12 bg-slate-50 border-slate-200 rounded-xl"
                value={cashLogForm.description}
                onChange={(e) => setCashLogForm({...cashLogForm, description: e.target.value})}
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="ghost" onClick={() => setShowCashLogModal(false)} className="rounded-xl">Batal</Button>
            <Button 
              disabled={isProcessing} 
              onClick={handleCashLog} 
              className={cn(
                "flex-1 text-white rounded-xl font-bold",
                cashLogForm.type === 'in' ? "bg-emerald-600 hover:bg-emerald-700" : "bg-red-600 hover:bg-red-700"
              )}
            >
              {isProcessing && <Loader2 className="h-4 w-4 animate-spin mr-2" />} 
              KONFIRMASI {cashLogForm.type === 'in' ? 'PENAMBAHAN' : 'PENGELUARAN'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

