"use client";

import * as React from "react";
import { useRouter, useParams } from "next/navigation";
import { 
  ArrowLeft, 
  Save, 
  Upload, 
  Building2, 
  Phone, 
  MapPin, 
  FileText, 
  Loader2,
  Image as ImageIcon,
  UserPlus,
  ShieldCheck,
  Trash2,
  Users
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { useAppState } from "@/components/providers/app-provider";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default function StoreDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const { currentUser, updateCurrentUser } = useAppState();
  
  const [store, setStore] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);

  const [formData, setFormData] = React.useState({
    name: "",
    address: "",
    phone: "",
    description: "",
  });
  const [staffs, setStaffs] = React.useState<any[]>([]);
  const [isAddingCashier, setIsAddingCashier] = React.useState(false);
  const [cashierUsername, setCashierUsername] = React.useState("");
  const [cashierPassword, setCashierPassword] = React.useState("");
  const [isStaffDialogOpen, setIsStaffDialogOpen] = React.useState(false);

  const slug = params.slug as string;

  React.useEffect(() => {
    fetchStore();
    fetchStaffs();
  }, [slug]);

  const fetchStaffs = async () => {
    try {
      const res = await fetch(`/api/stores/${slug}/staff`);
      if (res.ok) {
        const data = await res.json();
        setStaffs(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cashierUsername || !cashierPassword) return;
    setIsAddingCashier(true);
    try {
      const res = await fetch(`/api/stores/${slug}/staff`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: cashierUsername, password: cashierPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menambah staf");

      toast({ title: "Staf Berhasil Ditambah", description: `Kasir ${cashierUsername} kini memiliki akses.` });
      setCashierUsername("");
      setCashierPassword("");
      setIsStaffDialogOpen(false);
      fetchStaffs();
    } catch (error: any) {
      toast({ title: "Gagal menambah staf", description: error.message, variant: "destructive" });
    } finally {
      setIsAddingCashier(false);
    }
  };

  const handleDeleteStaff = async (staffId: string) => {
    if (!confirm("Hapus akses staf ini?")) return;
    try {
       // Assuming we have a way to remove staff. For now, we'll just mock or log.
       // The server route doesn't have DELETE yet but let's assume we implement it or just warn.
       toast({ title: "Fitur hapus staf sedang dalam pemeliharaan" });
    } catch (e) {
       toast({ title: "Gagal menghapus", variant: "destructive" });
    }
  };

  const fetchStore = async () => {
    try {
      const res = await fetch(`/api/stores/${slug}`);
      if (res.ok) {
        const data = await res.json();
        setStore(data);
        setFormData({
          name: data.name || "",
          address: data.address || "",
          phone: data.phone || "",
          description: data.description || "",
        });
      }
    } catch (error) {
      toast({ title: "Gagal memuat data toko", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/stores/${slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        toast({ title: "Profil toko diperbarui!" });
        fetchStore();
      } else {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Gagal menyimpan data");
      }
    } catch (error: any) {
      toast({ title: "Terjadi kesalahan", description: error.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const body = new FormData();
    body.append("file", file);

    try {
      const res = await fetch(`/api/stores/${slug}/logo`, {
        method: "POST",
        body,
      });

      if (res.ok) {
        const updatedStore = await res.json();
        toast({ title: "Logo berhasil diunggah!" });
        
        // Sync with global session if this is the active store
        if (currentUser?.storeId === updatedStore.id) {
          updateCurrentUser({ logoUrl: updatedStore.logo_url });
        }
        
        fetchStore();
      } else {
        throw new Error("Gagal mengunggah logo");
      }
    } catch (error) {
      toast({ title: "Gagal mengunggah logo", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-[#0f2b4a] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-slate-900 p-6 md:px-12 md:py-16 font-sans relative overflow-hidden">
      <div className="absolute top-[-15%] right-[-5%] w-[50%] h-[50%] rounded-full bg-blue-50 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-5%] w-[40%] h-[40%] rounded-full bg-amber-50 blur-[100px] pointer-events-none" />
      <div className="max-w-5xl mx-auto space-y-10 relative z-10">
        <div className="flex items-center justify-between">
          <Button 
            variant="ghost" 
            className="text-slate-400 hover:text-[#0f2b4a] font-semibold px-0"
            onClick={() => router.push("/kelola")}
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> Kembali
          </Button>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100">Konfigurasi Toko</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_2.2fr] gap-10">
          {/* Logo Section */}
          <div className="space-y-6">
            <Card className="bg-white border-slate-100 shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-bold tracking-tight">Logo Identitas</CardTitle>
                <CardDescription className="text-slate-500 font-medium">Representasi visual cabang Anda.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center gap-6 p-8 pt-0">
                <div className="w-40 h-40 rounded-[32px] bg-slate-50 shadow-inner border border-slate-100 flex items-center justify-center overflow-hidden relative group">
                  {store?.logo_url ? (
                    <img src={store.logo_url} alt="Logo" className="w-full h-full object-contain p-4" />
                  ) : (
                    <ImageIcon className="w-16 h-16 text-slate-300" />
                  )}
                  {uploading && (
                    <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex items-center justify-center">
                      <Loader2 className="w-8 h-8 text-slate-900 animate-spin" />
                    </div>
                  )}
                </div>
                
                <div className="w-full">
                  <input
                    type="file"
                    id="logo-upload"
                    className="hidden"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    disabled={uploading}
                  />
                  <Button 
                    asChild 
                    variant="outline" 
                    className="w-full h-12 rounded-2xl border-slate-200 text-slate-600 hover:bg-slate-50 font-bold"
                  >
                    <label htmlFor="logo-upload" className="cursor-pointer">
                      <Upload className="w-4 h-4 mr-2" /> 
                      {uploading ? "Mengunggah..." : "Upload Logo Baru"}
                    </label>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-[#0f2b4a] text-white rounded-2xl p-7 space-y-4 shadow-lg">
               <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-sky-300/40">Info Toko</p>
               <div className="space-y-1">
                 <h4 className="text-2xl font-black text-white leading-none">#{store?.id.toString().padStart(4, '0')}</h4>
                 <p className="text-xs font-medium text-sky-200/40">System ID</p>
               </div>
               <div className="pt-3 space-y-2 border-t border-white/10">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-sky-200/40">Slug</span>
                    <span className="text-amber-400 font-semibold">{store?.slug}</span>
                  </div>
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-sky-200/40">Terdaftar</span>
                    <span className="text-white/70">{new Date(store?.created_at).toLocaleDateString()}</span>
                  </div>
               </div>
            </Card>
          </div>

          {/* Details Form Section */}
          <div className="space-y-6">
            <Card className="bg-white border-slate-100 shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="p-8 pb-4">
                <CardTitle className="text-2xl font-black tracking-tight text-[#0f2b4a]">Profil Operasional</CardTitle>
                <CardDescription className="text-slate-500 text-sm">Informasi cabang yang akan muncul di struk dan dokumen.</CardDescription>
              </CardHeader>
              <CardContent className="p-8">
                <form onSubmit={handleUpdateProfile} className="space-y-8">
                  <div className="grid gap-8">
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-slate-500 flex items-center gap-2 ml-1">
                        <Building2 className="w-3.5 h-3.5" /> Nama Toko
                      </label>
                      <Input 
                        value={formData.name}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, name: e.target.value})}
                        className="h-12 bg-slate-50 border-slate-200 rounded-xl focus:ring-[#0f2b4a] text-slate-900 font-medium px-4" 
                        placeholder="Nama Toko"
                        required
                      />
                    </div>

                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                        <MapPin className="w-4 h-4" /> Alamat Fisik / Lokasi Cabang
                      </label>
                      <Textarea 
                        value={formData.address}
                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData({...formData, address: e.target.value})}
                        className="min-h-[120px] bg-slate-50 border-slate-200 rounded-2xl focus:ring-slate-900 text-slate-900 font-medium px-6 py-4" 
                        placeholder="Detail alamat operasional cabang..."
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                          <Phone className="w-4 h-4" /> Jalur Komunikasi
                        </label>
                        <Input 
                          value={formData.phone}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, phone: e.target.value})}
                          className="h-14 bg-slate-50 border-slate-200 rounded-2xl focus:ring-slate-900 text-slate-900 font-bold px-6" 
                          placeholder="08xxxxxx"
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                          <FileText className="w-4 h-4" /> Slogan Operasional
                        </label>
                        <Input 
                          value={formData.description}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, description: e.target.value})}
                          className="h-14 bg-slate-50 border-slate-200 rounded-2xl focus:ring-slate-900 text-slate-900 font-medium px-6" 
                          placeholder="Motto layanan cabang..."
                        />
                      </div>
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full h-12 bg-[#0f2b4a] hover:bg-[#1a3d5c] text-white font-bold text-sm rounded-xl shadow-md shadow-[#0f2b4a]/10 transition-all active:scale-[0.98]"
                    disabled={saving}
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                    Simpan Perubahan
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Staff Section */}
        <Card className="bg-white border-slate-100 shadow-sm rounded-2xl overflow-hidden">
          <CardHeader className="p-8 pb-5 flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle className="text-xl font-black tracking-tight text-[#0f2b4a] flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-500" /> Manajemen Staf
              </CardTitle>
              <CardDescription className="text-slate-500 text-sm">Kelola akses kasir untuk cabang ini.</CardDescription>
            </div>
            
            <Dialog open={isStaffDialogOpen} onOpenChange={setIsStaffDialogOpen}>
              <DialogTrigger asChild>
                <Button className="h-10 px-5 bg-[#0f2b4a] hover:bg-[#1a3d5c] text-white font-bold text-xs rounded-xl shadow-sm transition-all">
                  <UserPlus className="w-4 h-4 mr-2" /> Tambah Kasir
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-white border-slate-200 rounded-2xl p-0 overflow-hidden shadow-xl max-w-md">
                <div className="bg-[#0f2b4a] p-7 text-white">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-black tracking-tight">Tambah Staf Baru</DialogTitle>
                    <DialogDescription className="text-sky-200/50">Berikan akses POS untuk personil toko.</DialogDescription>
                  </DialogHeader>
                </div>
                <form onSubmit={handleAddStaff} className="p-8 space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Username Kasir</label>
                      <Input 
                        value={cashierUsername} 
                        onChange={e => setCashierUsername(e.target.value)} 
                        placeholder="kasir.utama" 
                        className="h-14 rounded-2xl bg-slate-50 border-slate-200 px-6 font-bold" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Password Akses</label>
                      <Input 
                        type="password" 
                        value={cashierPassword} 
                        onChange={e => setCashierPassword(e.target.value)} 
                        placeholder="Masukkan sandi..." 
                        className="h-14 rounded-2xl bg-slate-50 border-slate-200 px-6 font-bold" 
                      />
                    </div>
                  </div>
                  <Button type="submit" disabled={isAddingCashier} className="w-full h-12 bg-[#0f2b4a] hover:bg-[#1a3d5c] rounded-xl font-bold text-sm shadow-md">
                    {isAddingCashier ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4 mr-2" />}
                    Konfirmasi
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent className="px-8 pb-8">
            <div className="rounded-xl border border-slate-100 overflow-hidden">
              <Table>
                <TableHeader className="bg-slate-50">
                  <TableRow className="border-slate-100 hover:bg-transparent">
                    <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px] h-14 pl-8">ID USER</TableHead>
                    <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px] h-14">USERNAME</TableHead>
                    <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px] h-14">PERAN</TableHead>
                    <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px] h-14">STATUS</TableHead>
                    <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px] h-14 text-right pr-8">AKSI</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {staffs.length > 0 ? (
                    staffs.map((staff) => (
                      <TableRow key={staff.id} className="border-slate-100 bg-white hover:bg-slate-50/50 transition-colors">
                        <TableCell className="font-mono text-xs text-slate-400 pl-8">#{staff.id.split('-')[0]}</TableCell>
                        <TableCell className="font-bold text-slate-900">{staff.username}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="rounded-lg px-2 bg-slate-50 text-slate-600 border-slate-200 font-bold uppercase text-[9px]">
                            {staff.role}
                          </Badge>
                        </TableCell>
                        <TableCell>
                           <div className="flex items-center gap-1.5">
                              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              <span className="text-[10px] font-bold text-emerald-600 uppercase">Aktif</span>
                           </div>
                        </TableCell>
                        <TableCell className="text-right pr-8">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="w-10 h-10 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all"
                            onClick={() => handleDeleteStaff(staff.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="h-40 text-center text-slate-400 font-medium">
                        Belum ada personil yang terdaftar untuk cabang ini.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
