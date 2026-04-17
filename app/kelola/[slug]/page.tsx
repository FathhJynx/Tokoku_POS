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
  Image as ImageIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { useAppState } from "@/components/providers/app-provider";

export default function StoreDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const { currentUser } = useAppState();
  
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

  const slug = params.slug as string;

  React.useEffect(() => {
    fetchStore();
  }, [slug]);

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
        toast({ title: "Logo berhasil diunggah!" });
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
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-sky-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 p-6 md:p-12 font-sans">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <Button 
            variant="ghost" 
            className="text-slate-400 hover:text-white"
            onClick={() => router.push("/kelola")}
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> Kembali ke Daftar
          </Button>
        </div>

        <div className="grid md:grid-cols-[1fr_2fr] gap-8">
          {/* Logo Section */}
          <div className="space-y-6">
            <Card className="bg-slate-900/50 border-white/10 overflow-hidden">
              <CardHeader>
                <CardTitle className="text-lg">Logo Bisnis</CardTitle>
                <CardDescription>Format PNG atau JPG disarankan.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center gap-6 p-8 pt-0">
                <div className="w-32 h-32 rounded-3xl bg-slate-800 border-2 border-dashed border-white/10 flex items-center justify-center overflow-hidden relative group">
                  {store?.logo_url ? (
                    <img src={store.logo_url} alt="Logo" className="w-full h-full object-contain" />
                  ) : (
                    <ImageIcon className="w-12 h-12 text-slate-600" />
                  )}
                  {uploading && (
                    <div className="absolute inset-0 bg-slate-950/60 flex items-center justify-center">
                      <Loader2 className="w-8 h-8 text-sky-500 animate-spin" />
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
                    className="w-full h-12 rounded-2xl border-white/10 text-slate-300 hover:bg-white/5"
                  >
                    <label htmlFor="logo-upload" className="cursor-pointer">
                      <Upload className="w-4 h-4 mr-2" /> 
                      {uploading ? "Mengunggah..." : "Pilih File Logo"}
                    </label>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Details Form Section */}
          <div className="space-y-6">
            <Card className="bg-slate-900 border-white/10 rounded-[32px] overflow-hidden">
              <CardHeader className="p-8 pb-4">
                <CardTitle className="text-2xl font-black">Lengkapi Profil Toko</CardTitle>
                <CardDescription>Informasi ini akan muncul di struk dan dashboard operasional.</CardDescription>
              </CardHeader>
              <CardContent className="p-8">
                <form onSubmit={handleUpdateProfile} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
                      <Building2 className="w-3 h-3" /> Nama Cabang
                    </label>
                    <Input 
                      value={formData.name}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, name: e.target.value})}
                      className="h-12 bg-white/5 border-white/10 rounded-xl focus:ring-sky-500 text-white placeholder:text-slate-600" 
                      placeholder="Nama Toko"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
                      <MapPin className="w-3 h-3" /> Alamat Lengkap
                    </label>
                    <Textarea 
                      value={formData.address}
                      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData({...formData, address: e.target.value})}
                      className="min-h-[100px] bg-white/5 border-white/10 rounded-xl focus:ring-sky-500 text-white placeholder:text-slate-600" 
                      placeholder="Jln. Raya No. 123..."
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
                        <Phone className="w-3 h-3" /> Nomor Telepon
                      </label>
                      <Input 
                        value={formData.phone}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, phone: e.target.value})}
                        className="h-12 bg-white/5 border-white/10 rounded-xl focus:ring-sky-500 text-white placeholder:text-slate-600" 
                        placeholder="0812..."
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
                      <FileText className="w-3 h-3" /> Deskripsi / Slogan
                    </label>
                    <Input 
                      value={formData.description}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, description: e.target.value})}
                      className="h-12 bg-white/5 border-white/10 rounded-xl focus:ring-sky-500 text-white placeholder:text-slate-600" 
                      placeholder="Pusat Belanja Terlengkap..."
                    />
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full h-14 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-2xl shadow-xl shadow-sky-500/20"
                    disabled={saving}
                  >
                    {saving && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                    Simpan Perubahan
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
