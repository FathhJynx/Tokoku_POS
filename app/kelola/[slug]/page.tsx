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
      <div className="min-h-screen bg-[linear-gradient(180deg,#f3f6ef_0%,#eef2ff_100%)] flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-slate-900 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.18),_transparent_32%),radial-gradient(circle_at_bottom_right,_rgba(245,158,11,0.16),_transparent_28%),linear-gradient(180deg,#f3f6ef_0%,#eef2ff_100%)] text-slate-900 p-6 md:px-12 md:py-16 font-sans">
      <div className="max-w-5xl mx-auto space-y-10">
        <div className="flex items-center justify-between">
          <Button 
            variant="ghost" 
            className="text-slate-500 hover:text-slate-900 font-bold px-0"
            onClick={() => router.push("/kelola")}
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> Kembali ke Manajemen Unit
          </Button>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-sky-600 bg-sky-50 px-3 py-1.5 rounded-full border border-sky-100">Store Configuration</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_2.2fr] gap-10">
          {/* Logo Section */}
          <div className="space-y-6">
            <Card className="bg-white/90 border-white/70 shadow-panel rounded-[40px] overflow-hidden">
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

            <Card className="bg-slate-900 text-white rounded-[40px] p-8 space-y-4 shadow-2xl">
               <p className="text-[10px] font-bold tracking-[0.3em] uppercase opacity-50">Sensus Data</p>
               <div className="space-y-1">
                 <h4 className="text-3xl font-black text-sky-400 leading-none">#{store?.id.toString().padStart(4, '0')}</h4>
                 <p className="text-sm font-medium opacity-60">System Identification Key</p>
               </div>
               <div className="pt-4 space-y-2">
                  <div className="flex justify-between text-xs font-bold font-mono">
                    <span className="opacity-40 uppercase">Slug Path</span>
                    <span className="text-sky-300">{store?.slug}</span>
                  </div>
                  <div className="flex justify-between text-xs font-bold font-mono">
                    <span className="opacity-40 uppercase">Registration</span>
                    <span>{new Date(store?.created_at).toLocaleDateString()}</span>
                  </div>
               </div>
            </Card>
          </div>

          {/* Details Form Section */}
          <div className="space-y-6">
            <Card className="bg-white/95 border-white/70 shadow-panel rounded-[40px] overflow-hidden">
              <CardHeader className="p-10 pb-4">
                <CardTitle className="text-4xl font-black tracking-tighter text-slate-900">Profil Operasional</CardTitle>
                <CardDescription className="text-slate-500 text-lg font-medium">Informasi resmi cabang yang akan muncul di struk dan manifest.</CardDescription>
              </CardHeader>
              <CardContent className="p-10">
                <form onSubmit={handleUpdateProfile} className="space-y-8">
                  <div className="grid gap-8">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                        <Building2 className="w-4 h-4" /> Nama Resmi Unit
                      </label>
                      <Input 
                        value={formData.name}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, name: e.target.value})}
                        className="h-14 bg-slate-50 border-slate-200 rounded-2xl focus:ring-slate-900 text-slate-900 font-bold text-lg px-6" 
                        placeholder="Nama Unit Bisnis"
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
                    className="w-full h-16 bg-slate-900 hover:bg-slate-800 text-white font-black text-lg rounded-3xl shadow-2xl shadow-slate-900/10 transition-all active:scale-[0.98]"
                    disabled={saving}
                  >
                    {saving ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-3" />}
                    SIMPAN KONFIGURASI PROFIL
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Staff Section */}
        <Card className="bg-white/95 border-white/70 shadow-panel rounded-[40px] overflow-hidden">
          <CardHeader className="p-10 pb-6 flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle className="text-3xl font-black tracking-tighter text-slate-900 flex items-center gap-3">
                <Users className="w-8 h-8 text-sky-500" /> Manajemen Personil
              </CardTitle>
              <CardDescription className="text-slate-500 font-medium">Otoritas akses kasir untuk cabang ini.</CardDescription>
            </div>
            
            <Dialog open={isStaffDialogOpen} onOpenChange={setIsStaffDialogOpen}>
              <DialogTrigger asChild>
                <Button className="h-14 px-8 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-2xl shadow-xl transition-all">
                  <UserPlus className="w-5 h-5 mr-3" /> DAFTARKAN KASIR
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-white/95 backdrop-blur-3xl border-white/70 rounded-[40px] p-0 overflow-hidden shadow-2xl max-w-md">
                <div className="bg-slate-900 p-8 text-white">
                  <DialogHeader>
                    <DialogTitle className="text-2xl font-black tracking-tight">Otoritas Staff</DialogTitle>
                    <DialogDescription className="text-slate-400 font-medium tracking-wide">Berikan akses masuk ke sistem POS untuk personil toko Anda.</DialogDescription>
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
                  <Button type="submit" disabled={isAddingCashier} className="w-full h-14 bg-sky-600 hover:bg-sky-500 rounded-2xl font-black text-lg shadow-xl shadow-sky-600/20">
                    {isAddingCashier ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShieldCheck className="w-5 h-5 mr-3" />}
                    KONFIRMASI AKSES
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent className="px-10 pb-10">
            <div className="rounded-3xl border border-slate-100 overflow-hidden bg-slate-50/50">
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
