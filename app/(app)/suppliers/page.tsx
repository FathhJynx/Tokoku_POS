"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";
import { Plus, Search, Truck, Phone, User as UserIcon, Trash2, Edit, Loader2 } from "lucide-react";
import { CustomPagination } from "@/components/ui/custom-pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppState } from "@/components/providers/app-provider";

export default function SuppliersPage() {
  const { currentUser } = useAppState();
  const [suppliers, setSuppliers] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [query, setQuery] = React.useState("");
  const { toast } = useToast();

  // Pagination
  const [page, setPage] = React.useState(1);
  const pageSize = 6;

  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [editingSupplier, setEditingSupplier] = React.useState<any>(null);

  // Form State
  const [formData, setFormData] = React.useState({
    name: "",
    contact_person: "",
    phone: ""
  });

  const fetchSuppliers = async () => {
    if (!currentUser?.storeId) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/suppliers?storeId=${currentUser.storeId}`);
      if (res.ok) {
        setSuppliers(await res.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchSuppliers();
  }, []);

  const handleOpenModal = (supplier: any = null) => {
    if (supplier) {
      setEditingSupplier(supplier);
      setFormData({
        name: supplier.name,
        contact_person: supplier.contact_person || "",
        phone: supplier.phone || ""
      });
    } else {
      setEditingSupplier(null);
      setFormData({ name: "", contact_person: "", phone: "" });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.name) {
      toast({ title: "Nama wajib diisi", variant: "destructive" });
      return;
    }

    try {
      setIsProcessing(true);
      const url = editingSupplier ? `/api/suppliers/${editingSupplier.id}` : '/api/suppliers';
      const method = editingSupplier ? 'PUT' : 'POST';

      const res = await fetch(url + (editingSupplier ? `?storeId=${currentUser?.storeId}` : ''), {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, store_id: currentUser?.storeId })
      });

      if (res.ok) {
        toast({ title: editingSupplier ? "Supplier diperbarui" : "Supplier ditambahkan" });
        setIsModalOpen(false);
        fetchSuppliers();
      }
    } catch (e) {
      toast({ title: "Terjadi kesalahan", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Hapus supplier ini? Tindakan ini tidak bisa dibatalkan.")) return;
    try {
      setIsProcessing(true);
      const res = await fetch(`/api/suppliers/${id}?storeId=${currentUser?.storeId}`, { method: 'DELETE' });
      if (res.ok) {
        toast({ title: "Supplier dihapus" });
        fetchSuppliers();
      }
    } catch (e) {
    } finally {
      setIsProcessing(false);
    }
  };

  const filteredSuppliers = suppliers.filter(s => 
    s.name.toLowerCase().includes(query.toLowerCase()) || 
    (s.contact_person && s.contact_person.toLowerCase().includes(query.toLowerCase()))
  );

  const paginatedSuppliers = filteredSuppliers.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.ceil(filteredSuppliers.length / pageSize);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white/50 backdrop-blur-xl p-4 rounded-[28px] border border-white/70 shadow-panel">
        <div className="flex items-center gap-4 flex-1 max-w-md">
          <div className="relative w-full ml-2">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Cari distributor atau PIC..." 
              className="pl-9 bg-white border-slate-200 rounded-xl"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            />
          </div>
        </div>
        <Button onClick={() => handleOpenModal()} className="gap-2 bg-slate-900 h-11 rounded-xl px-6 mr-1">
          <Plus className="h-4 w-4" />
          Registrasi Supplier
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="border-white/70 bg-white/90 rounded-[28px] overflow-hidden">
               <CardHeader className="pb-3 flex flex-row items-start justify-between">
                 <div className="space-y-2">
                   <Skeleton className="h-6 w-32" />
                   <Skeleton className="h-4 w-24" />
                 </div>
                 <Skeleton className="h-12 w-12 rounded-2xl" />
               </CardHeader>
               <CardContent className="space-y-4">
                 <Skeleton className="h-4 w-20" />
                 <Separator className="bg-slate-100" />
                 <div className="flex gap-2">
                   <Skeleton className="h-10 flex-1 rounded-xl" />
                   <Skeleton className="h-10 w-10 rounded-xl" />
                 </div>
               </CardContent>
            </Card>
          ))
        ) : paginatedSuppliers.map((s) => (
          <Card key={s.id} className="border-white/70 bg-white/90 hover:shadow-2xl transition-all duration-300 group overflow-hidden rounded-[28px]">
            <CardHeader className="pb-3 flex flex-row items-start justify-between">
              <div>
                <CardTitle className="text-xl font-bold text-slate-900">{s.name}</CardTitle>
                <CardDescription className="flex items-center gap-1.5 mt-1 text-slate-500">
                  <UserIcon className="h-3.5 w-3.5" />
                  {s.contact_person || "Tidak ada PIC"}
                </CardDescription>
              </div>
              <div className="bg-sky-50 p-3 rounded-2xl text-sky-600 group-hover:bg-sky-600 group-hover:text-white transition-all duration-500">
                <Truck className="h-6 w-6" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-2.5 text-sm text-slate-600 font-medium">
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
                    <Phone className="h-3.5 w-3.5" />
                  </div>
                  {s.phone || "—"}
                </div>
                <Separator className="bg-slate-100" />
                <div className="flex gap-2 pt-1">
                  <Button variant="outline" size="sm" className="flex-1 rounded-xl h-10 border-slate-200 hover:bg-slate-50" onClick={() => handleOpenModal(s)}>
                    <Edit className="h-3.5 w-3.5 mr-2" />
                    Edit Detail
                  </Button>
                  <Button disabled={isProcessing} variant="ghost" size="sm" className="w-10 h-10 rounded-xl text-red-500 hover:bg-red-50" onClick={() => handleDelete(s.id)}>
                    {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {!loading && filteredSuppliers.length === 0 && (
          <div className="col-span-full py-24 text-center text-slate-400 border-2 border-dashed rounded-[40px] border-slate-200 bg-white/50">
            <Truck className="w-16 h-16 mx-auto mb-4 opacity-10" />
            <p className="text-lg font-medium">Mitra distributor tidak ditemukan.</p>
            <p className="text-sm">Gunakan pencarian lain atau tambah supplier baru.</p>
          </div>
        )}
      </div>

      <CustomPagination 
        currentPage={page} 
        totalPages={totalPages} 
        onPageChange={setPage} 
        pageSize={pageSize}
        totalItems={filteredSuppliers.length}
      />

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-md rounded-3xl p-0 overflow-hidden border-none shadow-2xl">
          <div className="bg-slate-900 p-8 text-white relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">{editingSupplier ? "Edit Distributor" : "Supplier Baru"}</DialogTitle>
              <DialogDescription className="text-slate-400">Pastikan informasi kontak benar untuk kelancaran pengadaan.</DialogDescription>
            </DialogHeader>
          </div>
          <div className="p-8 space-y-5 bg-white">
            <div className="space-y-2">
              <Label className="font-semibold">Nama Perusahaan / Toko *</Label>
              <Input 
                value={formData.name} 
                onChange={(e) => setFormData({...formData, name: e.target.value})} 
                placeholder="Misal: PT. Sembako Jaya"
                className="h-12 bg-slate-50 border-slate-200 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label className="font-semibold">Person in Charge (PIC)</Label>
              <Input 
                value={formData.contact_person} 
                onChange={(e) => setFormData({...formData, contact_person: e.target.value})} 
                placeholder="Nama sales / penanggung jawab"
                className="h-12 bg-slate-50 border-slate-200 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label className="font-semibold">Kontak (Telp/WA)</Label>
              <Input 
                value={formData.phone} 
                onChange={(e) => setFormData({...formData, phone: e.target.value})} 
                placeholder="08xxxxxxxx"
                className="h-12 bg-slate-50 border-slate-200 rounded-xl"
              />
            </div>
            <div className="flex gap-3 pt-4">
              <Button variant="ghost" className="flex-1 h-12 rounded-xl" onClick={() => setIsModalOpen(false)}>Batal</Button>
              <Button disabled={isProcessing} className="flex-[2] h-12 bg-slate-900 rounded-xl shadow-lg" onClick={handleSubmit}>
                {isProcessing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                {editingSupplier ? "Perbarui Data" : "Registrasi"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const Separator = ({ className }: { className?: string }) => <div className={`h-[1px] w-full bg-slate-100 ${className}`} />;
