"use client";

import * as React from "react";
import { 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal, 
  Pencil, 
  Trash2, 
  Tag, 
  Barcode, 
  Package, 
  Loader2,
  AlertCircle,
  Layers,
  HelpCircle,
  Zap,
  Check
} from "lucide-react";
import { useAppState } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { CustomPagination } from "@/components/ui/custom-pagination";

export default function ProdukManagementPage() {
  const { currentUser, isReady } = useAppState();
  const { toast } = useToast();
  
  const [products, setProducts] = React.useState<any[]>([]);
  const [categories, setCategories] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [query, setQuery] = React.useState("");
  
  // Pagination States
  const [prodPage, setProdPage] = React.useState(1);
  const [catPage, setCatPage] = React.useState(1);
  const pageSize = 8;
  
  // Product Form states
  const [isOpen, setIsOpen] = React.useState(false);
  const [isEditing, setIsEditing] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [selectedProduct, setSelectedProduct] = React.useState<any>(null);
  
  const [formData, setFormData] = React.useState({
    name: "",
    sku: "",
    category_id: "",
    purchase_price: "",
    selling_price: "",
    current_stock: "0",
    min_stock_threshold: "5"
  });
  const [skuManual, setSkuManual] = React.useState(false);

  const generateSKU = (name: string) => {
    if (!name) return "";
    const cleanName = name.replace(/[^a-zA-Z0-9 ]/g, "");
    const initials = cleanName
      .split(" ")
      .filter(w => w.length > 0)
      .map(w => w[0].toUpperCase())
      .join("")
      .slice(0, 4);
    const random = Math.floor(1000 + Math.random() * 9000);
    return initials.length > 0 ? `${initials}-${random}` : `PROD-${random}`;
  };

  // Category Form states
  const [isCatEditing, setIsCatEditing] = React.useState(false);
  const [catSubmitting, setCatSubmitting] = React.useState(false);
  const [selectedCat, setSelectedCat] = React.useState<any>(null);
  const [catName, setCatName] = React.useState("");

  // Quick Restock states
  const [restockOpen, setRestockOpen] = React.useState(false);
  const [restockData, setRestockData] = React.useState({
    productId: null as number | null,
    productName: "",
    quantity: "",
    purchasePrice: "",
    sellingPrice: "",
    updatePrice: false,
    updateSellingPrice: false
  });
  const [restockSubmitting, setRestockSubmitting] = React.useState(false);

  // Confirmation Dialog states
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [confirmConfig, setConfirmConfig] = React.useState<{
    title: string;
    description: string;
    onConfirm: () => Promise<void>;
    actionLabel: string;
  } | null>(null);

  const fetchData = React.useCallback(async () => {
    if (!currentUser?.storeId) return;
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        fetch(`/api/products?storeId=${currentUser.storeId}`),
        fetch(`/api/categories?storeId=${currentUser.storeId}`)
      ]);
      
      if (prodRes.ok && catRes.ok) {
        setProducts(await prodRes.json());
        setCategories(await catRes.json());
      }
    } catch (error) {
      toast({ title: "Gagal memuat data", description: "Terjadi kesalahan saat mengambil produk.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [currentUser?.storeId, toast]);

  React.useEffect(() => {
    if (isReady && currentUser?.storeId) {
      fetchData();
    }
  }, [isReady, currentUser?.storeId, fetchData]);

  // Product Handlers
  const handleOpenAdd = () => {
    setIsEditing(false);
    setSelectedProduct(null);
    setFormData({
      name: "",
      sku: "",
      category_id: categories.length > 0 ? categories[0].id.toString() : "",
      purchase_price: "",
      selling_price: "",
      current_stock: "0",
      min_stock_threshold: "5"
    });
    setIsOpen(true);
    setSkuManual(false);
  };

  const handleOpenEdit = (product: any) => {
    setIsEditing(true);
    setSelectedProduct(product);
    setFormData({
      name: product.name,
      sku: product.sku,
      category_id: product.category_id ? product.category_id.toString() : "",
      purchase_price: product.purchase_price.toString(),
      selling_price: product.selling_price.toString(),
      current_stock: product.current_stock.toString(),
      min_stock_threshold: product.min_stock_threshold.toString()
    });
    setSkuManual(true);
    setIsOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const payload = {
      ...formData,
      store_id: currentUser?.storeId,
      user_id: currentUser?.id,
      category_id: formData.category_id ? parseInt(formData.category_id) : null,
      purchase_price: parseFloat(formData.purchase_price),
      selling_price: parseFloat(formData.selling_price),
      current_stock: parseInt(formData.current_stock),
      min_stock_threshold: parseInt(formData.min_stock_threshold)
    };

    try {
      const url = isEditing ? `/api/products/${selectedProduct.id}` : '/api/products';
      const method = isEditing ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        toast({ title: isEditing ? "Produk diperbarui" : "Produk ditambahkan", description: `${formData.name} berhasil disimpan.` });
        setIsOpen(false);
        fetchData();
      } else {
        const error = await res.json();
        throw new Error(error.error || "Gagal menyimpan produk");
      }
    } catch (e: any) {
      toast({ title: "Gagal menyimpan", description: e.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (id: number) => {
    setConfirmConfig({
      title: "Hapus Produk?",
      description: "Tindakan ini tidak dapat dibatalkan. Barcode dan stok barang ini akan dihapus permanen.",
      actionLabel: "Ya, Hapus Produk",
      onConfirm: async () => {
        try {
          const res = await fetch(`/api/products/${id}?user_id=${currentUser?.id}`, { method: 'DELETE' });
          if (res.ok) {
            toast({ title: "Dihapus", description: "Produk telah dihapus dari sistem." });
            fetchData();
          }
        } catch (e) {
          toast({ title: "Gagal menghapus", variant: "destructive" });
        }
      }
    });
    setConfirmOpen(true);
  };

  const handleOpenRestock = (product: any) => {
    setRestockData({
      productId: product.id,
      productName: product.name,
      quantity: "",
      purchasePrice: product.purchase_price.toString(),
      sellingPrice: product.selling_price.toString(),
      updatePrice: false,
      updateSellingPrice: false
    });
    setRestockOpen(true);
  };

  const handleRestockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restockData.productId || !currentUser?.id) return;
    setRestockSubmitting(true);

    try {
      // 1. Create Stock Log (Backend will calculate WAC / HPP update)
      const logRes = await fetch('/api/stock-logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: restockData.productId,
          user_id: currentUser.id,
          type: 'restock',
          quantity_change: parseInt(restockData.quantity),
          purchase_price: parseFloat(restockData.purchasePrice),
          selling_price: restockData.updateSellingPrice ? parseFloat(restockData.sellingPrice) : undefined,
          reference_id: "Quick Restock"
        })
      });

      if (!logRes.ok) throw new Error("Gagal mencatat perubahan stok");

      toast({ 
        title: "Stok Ditambahkan", 
        description: `Berhasil menambah ${restockData.quantity} item ke ${restockData.productName}.` 
      });
      setRestockOpen(false);
      fetchData();
    } catch (e: any) {
      toast({ title: "Gagal", description: e.message, variant: "destructive" });
    } finally {
      setRestockSubmitting(false);
    }
  };

  const currentMargin = React.useMemo(() => {
    const buy = parseFloat(restockData.purchasePrice) || 0;
    const sell = parseFloat(restockData.sellingPrice) || 0;
    if (buy <= 0) return 0;
    return ((sell - buy) / buy) * 100;
  }, [restockData.purchasePrice, restockData.sellingPrice]);

  // Category Handlers
  const handleOpenEditCat = (cat: any) => {
    setIsCatEditing(true);
    setSelectedCat(cat);
    setCatName(cat.name);
  };

  const handleCatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser?.storeId) {
      toast({ title: "Sesi Tidak Valid", description: "Silakan Logout dan login kembali.", variant: "destructive" });
      return;
    }
    setCatSubmitting(true);
    try {
      const url = isCatEditing ? `/api/categories/${selectedCat.id}` : '/api/categories';
      const method = isCatEditing ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: catName, storeId: currentUser.storeId })
      });
      if (res.ok) {
        toast({ title: isCatEditing ? "Kategori diperbarui" : "Kategori dibuat" });
        setIsCatEditing(false);
        setCatName("");
        fetchData();
      } else {
        const error = await res.json();
        throw new Error(error.error || "Gagal menyimpan kategori");
      }
    } catch (e: any) {
      toast({ title: "Gagal menyimpan", description: e.message, variant: "destructive" });
    } finally {
      setCatSubmitting(false);
    }
  };

  const handleCatDelete = (id: number) => {
    setConfirmConfig({
      title: "Hapus Kategori?",
      description: "Produk di dalam kategori ini akan kehilangan label kategorinya (Uncategorized).",
      actionLabel: "Ya, Hapus Kategori",
      onConfirm: async () => {
        try {
          const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
          if (res.ok) {
            toast({ title: "Kategori dihapus" });
            fetchData();
          }
        } catch (e) {
          toast({ title: "Gagal menghapus kategori", variant: "destructive" });
        }
      }
    });
    setConfirmOpen(true);
  };

  const filtered = products.filter(p => 
    p.name.toLowerCase().includes(query.toLowerCase()) || 
    p.sku.toLowerCase().includes(query.toLowerCase())
  );

  const paginatedProducts = filtered.slice((prodPage - 1) * pageSize, prodPage * pageSize);
  const totalProdPages = Math.ceil(filtered.length / pageSize);

  const paginatedCategories = categories.slice((catPage - 1) * pageSize, catPage * pageSize);
  const totalCatPages = Math.ceil(categories.length / pageSize);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Katalog Toko</h1>
          <p className="text-slate-500 mt-1">Kelola daftar barang dan kategori untuk cabang {currentUser?.branch}.</p>
        </div>
      </div>

      <Tabs defaultValue="produk" className="w-full">
        <TabsList className="bg-slate-100 p-1 rounded-2xl mb-6">
          <TabsTrigger value="produk" className="rounded-xl px-6 py-2.5 data-[state=active]:bg-white data-[state=active]:shadow-sm">
            <Package className="w-4 h-4 mr-2" /> Daftar Barang
          </TabsTrigger>
          <TabsTrigger value="kategori" className="rounded-xl px-6 py-2.5 data-[state=active]:bg-white data-[state=active]:shadow-sm">
            <Layers className="w-4 h-4 mr-2" /> Kategori
          </TabsTrigger>
        </TabsList>

        <TabsContent value="produk" className="space-y-4">
          <Card className="border-white/70 bg-white/90 shadow-panel overflow-hidden">
            <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50/50">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="relative w-full md:w-96">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input 
                    placeholder="Cari SKU atau nama barang..." 
                    className="pl-9 bg-white border-slate-200"
                    value={query}
                    onChange={e => { setQuery(e.target.value); setProdPage(1); }}
                  />
                </div>
                <Button onClick={handleOpenAdd} className="bg-sky-600 hover:bg-sky-700 shadow-sm">
                  <Plus className="w-4 h-4 mr-2" /> Tambah Produk
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-medium">
                      <th className="px-6 py-4">Produk</th>
                      <th className="px-6 py-4 text-center">SKU</th>
                      <th className="px-6 py-4">Kategori</th>
                      <th className="px-6 py-4 text-right font-semibold text-slate-900">Harga Jual</th>
                      <th className="px-6 py-4 text-center">Stok</th>
                      <th className="px-6 py-4"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {loading ? (
                      Array.from({ length: 5 }).map((_, i) => (
                        <tr key={i}>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <Skeleton className="h-10 w-10 rounded-xl" />
                              <Skeleton className="h-4 w-32" />
                            </div>
                          </td>
                          <td className="px-6 py-4"><Skeleton className="h-4 w-16 mx-auto" /></td>
                          <td className="px-6 py-4"><Skeleton className="h-6 w-20 rounded-full" /></td>
                          <td className="px-6 py-4 text-right"><Skeleton className="h-4 w-20 ml-auto" /></td>
                          <td className="px-6 py-4 text-center"><Skeleton className="h-4 w-8 mx-auto" /></td>
                          <td className="px-6 py-4 text-right"><Skeleton className="h-8 w-8 rounded-lg ml-auto" /></td>
                        </tr>
                      ))
                    ) : paginatedProducts.length > 0 ? (
                      paginatedProducts.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center border border-sky-100 flex-shrink-0">
                                <Package className="w-5 h-5" />
                              </div>
                              <p className="font-semibold text-slate-900">{item.name}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-center font-mono text-xs">{item.sku}</td>
                          <td className="px-6 py-4"><Badge variant="outline" className="font-normal">{item.category?.name || 'Uncategorized'}</Badge></td>
                          <td className="px-6 py-4 text-right font-bold text-indigo-600">Rp{Number(item.selling_price).toLocaleString()}</td>
                          <td className="px-6 py-4 text-center">
                             <div className="flex items-center justify-center gap-2">
                               <span className={item.current_stock <= item.min_stock_threshold ? "text-red-600 font-bold" : "text-slate-700 font-medium"}>{item.current_stock}</span>
                               {item.current_stock <= item.min_stock_threshold && <AlertCircle className="w-4 h-4 text-red-500" />}
                             </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-900"><MoreHorizontal className="w-4 h-4" /></Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-40 rounded-xl">
                                <DropdownMenuItem onClick={() => handleOpenRestock(item)} className="text-sky-600 font-semibold"><Plus className="w-4 h-4 mr-2" /> Restock Cepat</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleOpenEdit(item)}><Pencil className="w-4 h-4 mr-2" /> Edit</DropdownMenuItem>
                                <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(item.id)}><Trash2 className="w-4 h-4 mr-2" /> Hapus</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr><td colSpan={6} className="px-6 py-20 text-center text-slate-400">Belum ada produk ditemukan.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
            <CustomPagination 
              currentPage={prodPage} 
              totalPages={totalProdPages} 
              onPageChange={setProdPage} 
              pageSize={pageSize}
              totalItems={filtered.length}
            />
          </Card>
        </TabsContent>

        <TabsContent value="kategori" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-[1fr_2fr]">
            <Card className="border-white/70 bg-white/90 shadow-panel h-fit">
              <CardHeader>
                <CardTitle className="text-lg">Tambah Kategori</CardTitle>
                <CardDescription>Kategori membantu Anda membagi laporan penjualan per grup barang.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCatSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Nama Kategori</label>
                    <Input 
                      placeholder="Contoh: Minuman Dingin" 
                      value={catName}
                      onChange={e => setCatName(e.target.value)}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full bg-slate-900" disabled={catSubmitting}>
                    {catSubmitting && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                    {isCatEditing ? "Perbarui" : "Simpan Kategori"}
                  </Button>
                  {isCatEditing && (
                    <Button type="button" variant="ghost" className="w-full" onClick={() => {setIsCatEditing(false); setCatName("");}}>Batal Edit</Button>
                  )}
                </form>
              </CardContent>
            </Card>

            <Card className="border-white/70 bg-white/90 shadow-panel overflow-hidden">
              <CardHeader>
                <CardTitle className="text-lg">Daftar Kategori Aktif</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-medium">
                      <th className="px-6 py-3">Nama Kategori</th>
                      <th className="px-6 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {loading ? (
                      Array.from({ length: 3 }).map((_, i) => (
                        <tr key={i}>
                          <td className="px-6 py-4"><Skeleton className="h-4 w-32" /></td>
                          <td className="px-6 py-4"><Skeleton className="h-8 w-20 rounded-lg ml-auto" /></td>
                        </tr>
                      ))
                    ) : paginatedCategories.map(cat => (
                      <tr key={cat.id} className="hover:bg-slate-50/50">
                        <td className="px-6 py-4 font-medium">{cat.name}</td>
                        <td className="px-6 py-4 text-right flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => handleOpenEditCat(cat)}>
                            <Pencil className="w-4 h-4 text-slate-400" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleCatDelete(cat.id)}>
                            <Trash2 className="w-4 h-4 text-red-400" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                    {categories.length === 0 && (
                      <tr><td colSpan={2} className="px-6 py-10 text-center text-slate-400">Belum ada kategori.</td></tr>
                    )}
                  </tbody>
                </table>
              </CardContent>
              <CustomPagination 
                currentPage={catPage} 
                totalPages={totalCatPages} 
                onPageChange={setCatPage} 
                pageSize={pageSize}
                totalItems={categories.length}
              />
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Product Add/Edit Modal */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl rounded-3xl p-0 overflow-hidden border-none shadow-2xl">
          <form onSubmit={handleSubmit}>
            <div className="bg-slate-900 p-8 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/10 rounded-full -mr-16 -mt-16 blur-3xl"></div>
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold">{isEditing ? "Edit Produk" : "Produk Baru"}</DialogTitle>
                <DialogDescription className="text-slate-400">Lengkapi informasi dasar barang dan SKU.</DialogDescription>
              </DialogHeader>
            </div>
            <div className="p-8 grid md:grid-cols-2 gap-6 bg-white">
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-semibold">Nama Produk *</label>
                <Input 
                  required 
                  value={formData.name} 
                  onChange={e => {
                    const newName = e.target.value;
                    const newSku = !skuManual && !isEditing ? generateSKU(newName) : formData.sku;
                    setFormData({...formData, name: newName, sku: newSku});
                  }} 
                  className="h-11 bg-slate-50 border-slate-200" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold flex items-center justify-between">
                  SKU *
                  <button 
                    type="button" 
                    onClick={() => {
                      const newSku = generateSKU(formData.name);
                      setFormData({...formData, sku: newSku});
                      setSkuManual(true);
                    }}
                    className="text-[10px] text-sky-600 font-bold uppercase hover:underline"
                  >
                    Regenerate
                  </button>
                </label>
                <Input 
                  required 
                  value={formData.sku} 
                  onChange={e => {
                    setFormData({...formData, sku: e.target.value.toUpperCase()});
                    setSkuManual(true);
                  }} 
                  className="h-11 bg-slate-50 border-slate-200 uppercase font-mono" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold">Kategori</label>
                <select className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-md text-sm outline-none focus:ring-2 focus:ring-sky-500" value={formData.category_id} onChange={e => setFormData({...formData, category_id: e.target.value})}>
                  <option value="">Tanpa Kategori</option>
                  {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold">Harga Beli *</label>
                <Input type="number" required value={formData.purchase_price} onChange={e => setFormData({...formData, purchase_price: e.target.value})} className="h-11 bg-slate-50 border-slate-200" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-indigo-700">Harga Jual *</label>
                <Input type="number" required value={formData.selling_price} onChange={e => setFormData({...formData, selling_price: e.target.value})} className="h-11 border-indigo-100 bg-indigo-50 font-bold text-indigo-700" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold">Stok Awal</label>
                <Input type="number" value={formData.current_stock} onChange={e => setFormData({...formData, current_stock: e.target.value})} className="h-11 bg-slate-50 border-slate-200" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold">Minimum Stok</label>
                <Input type="number" value={formData.min_stock_threshold} onChange={e => setFormData({...formData, min_stock_threshold: e.target.value})} className="h-11 bg-slate-50 border-slate-200" />
              </div>
            </div>
            <DialogFooter className="bg-slate-50 p-6 gap-3">
              <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>Batal</Button>
              <Button type="submit" disabled={submitting} className="bg-slate-900 px-8">
                {submitting && <Loader2 className="w-4 h-4 animate-spin mr-2" />}Simpan
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Quick Restock Dialog (Manual Adjustment without Supplier) */}
      <Dialog open={restockOpen} onOpenChange={setRestockOpen}>
        <DialogContent className="max-w-2xl rounded-[40px] p-0 overflow-hidden border-none shadow-quick-panel">
          <form onSubmit={handleRestockSubmit}>
            <div className="bg-sky-600 p-8 text-white relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-3xl"></div>
               <DialogHeader>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center shrink-0">
                    <Zap className="w-6 h-6 text-white fill-white" />
                  </div>
                  <div>
                    <DialogTitle className="text-2xl font-black tracking-tight">Restock Mandiri</DialogTitle>
                    <DialogDescription className="text-sky-100 font-medium opacity-90">
                      Update stok & harga cepat untuk {restockData.productName}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>
            </div>
            
            <div className="p-8 grid md:grid-cols-2 gap-8 bg-white">
              {/* Column 1: Inventory Info */}
              <div className="space-y-6">
                <div className="space-y-3">
                  <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Stok Masuk</label>
                  <div className="relative">
                     <Input 
                      type="number" 
                      required 
                      min="1"
                      placeholder="0"
                      value={restockData.quantity} 
                      onChange={e => setRestockData({...restockData, quantity: e.target.value})} 
                      className="h-20 pl-6 bg-slate-50 border-slate-200 rounded-3xl text-3xl font-black text-slate-900 focus:ring-sky-600 transition-all" 
                    />
                    <div className="absolute right-6 top-7 font-black text-slate-400 uppercase tracking-widest text-xs">Unit</div>
                  </div>
                </div>

                <div className="p-4 rounded-3xl bg-slate-50 border border-slate-100 flex items-center gap-3">
                   <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400">
                      <Package className="w-5 h-5" />
                   </div>
                   <div>
                     <p className="text-[10px] font-black uppercase text-slate-400">Status Katalog</p>
                     <p className="text-xs font-bold text-slate-600 truncate max-w-[180px]">{restockData.productName}</p>
                   </div>
                </div>
              </div>

              {/* Column 2: Pricing Logic */}
              <div className="space-y-4">
                <div className="space-y-4">
                  <div 
                    className={cn(
                      "p-4 rounded-3xl border-2 transition-all cursor-pointer",
                      restockData.updatePrice ? "bg-amber-50/50 border-amber-200" : "bg-white border-dashed border-slate-200"
                    )}
                    onClick={() => setRestockData({...restockData, updatePrice: !restockData.updatePrice})}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-bold text-slate-800">Harga Beli Baru</p>
                      <div className={cn("w-5 h-5 rounded-full border-2", restockData.updatePrice ? "bg-amber-500 border-amber-500" : "border-slate-300")}>
                        {restockData.updatePrice && <Check className="w-3 h-3 text-white m-auto translate-y-0.5" />}
                      </div>
                    </div>
                    {restockData.updatePrice && (
                      <div className="relative animate-in slide-in-from-top-2" onClick={(e) => e.stopPropagation()}>
                        <div className="absolute left-3 top-3.5 font-bold text-amber-600 text-sm">Rp</div>
                        <Input 
                          type="number" 
                          value={restockData.purchasePrice} 
                          onChange={e => setRestockData({...restockData, purchasePrice: e.target.value})} 
                          onMouseDown={e => e.stopPropagation()}
                          className="h-12 pl-10 bg-white border-amber-100 rounded-2xl text-lg font-black text-amber-900" 
                        />
                      </div>
                    )}
                  </div>

                  <div 
                    className={cn(
                      "p-4 rounded-3xl border-2 transition-all cursor-pointer",
                      restockData.updateSellingPrice ? "bg-indigo-50/50 border-indigo-200" : "bg-white border-dashed border-slate-200"
                    )}
                    onClick={() => setRestockData({...restockData, updateSellingPrice: !restockData.updateSellingPrice})}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-slate-800">Harga Jual Baru</p>
                        {currentMargin > 0 && <Badge className="bg-emerald-500 text-white border-none text-[8px] h-3.5 px-1 font-black">+{currentMargin.toFixed(0)}%</Badge>}
                      </div>
                      <div className={cn("w-5 h-5 rounded-full border-2", restockData.updateSellingPrice ? "bg-indigo-600 border-indigo-600" : "border-slate-300")}>
                        {restockData.updateSellingPrice && <Check className="w-3 h-3 text-white m-auto translate-y-0.5" />}
                      </div>
                    </div>
                    {restockData.updateSellingPrice && (
                      <div className="space-y-3 animate-in slide-in-from-top-2" onClick={(e) => e.stopPropagation()}>
                        <div className="relative">
                          <div className="absolute left-3 top-3.5 font-bold text-indigo-600 text-sm">Rp</div>
                          <Input 
                            type="number" 
                            value={restockData.sellingPrice} 
                            onChange={e => setRestockData({...restockData, sellingPrice: e.target.value})} 
                            onMouseDown={e => e.stopPropagation()}
                            className="h-12 pl-10 bg-white border-indigo-100 rounded-2xl text-lg font-black text-indigo-900" 
                          />
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {[1.2, 1.3, 1.5].map(m => (
                            <button 
                              key={m} type="button" 
                              onClick={(e) => { e.stopPropagation(); setRestockData({...restockData, sellingPrice: (Math.ceil((parseFloat(restockData.purchasePrice) * m) / 100) * 100).toString()}); }}
                              className="text-[9px] font-black px-2 py-1 rounded-lg bg-indigo-100 text-indigo-600 hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                            >
                              +{((m-1)*100).toFixed(0)}%
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
            
            <DialogFooter className="bg-slate-50 p-6 flex gap-3">
               <Button type="button" variant="ghost" onClick={() => setRestockOpen(false)} className="rounded-2xl h-12 px-6">Batal</Button>
               <Button type="submit" disabled={restockSubmitting} className="flex-1 h-12 bg-slate-900 hover:bg-sky-600 text-white rounded-2xl font-black text-base transition-all shadow-lg">
                 {restockSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "SIMPAN PERUBAHAN STOK"}
               </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="max-w-md rounded-3xl p-8 border-none shadow-2xl">
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center">
              <HelpCircle className="w-10 h-10" />
            </div>
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">{confirmConfig?.title}</DialogTitle>
              <DialogDescription className="text-slate-500">
                {confirmConfig?.description}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="w-full grid grid-cols-2 gap-3 pt-4">
              <Button variant="ghost" onClick={() => setConfirmOpen(false)} className="rounded-xl">Batal</Button>
              <Button 
                variant="destructive" 
                className="rounded-xl shadow-lg shadow-red-200" 
                onClick={async () => {
                  if (confirmConfig) {
                    await confirmConfig.onConfirm();
                    setConfirmOpen(false);
                  }
                }}
              >
                {confirmConfig?.actionLabel}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
