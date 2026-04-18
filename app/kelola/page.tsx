"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { 
  Copy, 
  Plus, 
  Store as StoreIcon, 
  UserPlus, 
  LogOut, 
  ArrowRight, 
  Loader2,
  Building2,
  ShieldCheck,
  LayoutDashboard,
  ExternalLink,
  ChevronRight,
  PlusCircle,
  Layers
} from "lucide-react";
import { useAppState } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { Skeleton } from "@/components/ui/skeleton";

export default function KelolaTokoPage() {
  const router = useRouter();
  const { currentUser, isReady, logout } = useAppState();
  const { toast } = useToast();
  
  const [stores, setStores] = React.useState<any[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isAddingStore, setIsAddingStore] = React.useState(false);
  const [newStoreName, setNewStoreName] = React.useState("");

  React.useEffect(() => {
    if (isReady && (!currentUser || currentUser.role !== 'manager' && currentUser.role !== 'admin')) {
      router.replace("/");
    } else if (isReady && currentUser) {
      fetchStores();
    }
  }, [currentUser, isReady, router]);

  const fetchStores = async () => {
    try {
      const res = await fetch(`/api/stores?userId=${currentUser?.id}`);
      if (res.ok) {
        const data = await res.json();
        setStores(data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddStore = async () => {
    if (!newStoreName) return;
    setIsAddingStore(true);
    try {
      const res = await fetch('/api/stores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser?.id, storeName: newStoreName })
      });
      if (res.ok) {
        const store = await res.json();
        setStores([...stores, store]);
        setNewStoreName("");
        toast({ title: "Toko berhasil dibuat!" });
      }
    } catch (e: any) {
      toast({ title: "Gagal membuat toko", description: e.message });
    } finally {
      setIsAddingStore(false);
    }
  };



  if (!isReady) return null;

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.18),_transparent_32%),radial-gradient(circle_at_bottom_right,_rgba(245,158,11,0.16),_transparent_28%),linear-gradient(180deg,#f3f6ef_0%,#eef2ff_100%)] text-slate-900 relative overflow-hidden flex flex-col">
      {/* Cinematic Background Accents */}
      <div className="absolute top-0 right-0 w-[50%] h-[50%] bg-sky-500/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[50%] h-[50%] bg-indigo-500/5 blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="fixed top-0 inset-x-0 z-50 flex justify-center px-6 pt-6">
        <div className="w-full max-w-7xl h-20 rounded-[32px] border border-white/70 bg-white/80 backdrop-blur-2xl flex items-center justify-between px-8 shadow-panel">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center">
              <Layers className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tighter text-slate-900 leading-none">TOKOKU</h1>
              <p className="text-[10px] font-bold tracking-[0.2em] text-sky-600 uppercase mt-1">Unit Management</p>
            </div>
          </div>
          <div className="flex items-center gap-6 font-semibold text-slate-500 text-sm">
             <div className="hidden md:flex items-center gap-2 border-r border-slate-200 pr-6 mr-6">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span className="text-slate-900">Admin: {currentUser?.name}</span>
             </div>
             <button onClick={logout} className="flex items-center gap-2 hover:text-red-500 transition-colors">
                <LogOut className="w-4 h-4" /> Keluar
             </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-6 pt-40 pb-20 relative z-10 font-sans">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div className="space-y-4">
             <h2 className="text-6xl font-black tracking-tighter text-slate-900 leading-[0.9]">Ekosistem <br/><span className="text-sky-600">Bisnis Anda.</span></h2>
             <p className="text-slate-500 max-w-md font-medium leading-relaxed text-lg">Kelola pendaftaran cabang baru, otoritas personil, dan pantau seluruh unit usaha dalam satu antarmuka sentral.</p>
          </div>
          
          <Dialog>
            <DialogTrigger asChild>
              <Button size="xl" className="h-16 px-10 rounded-2xl bg-slate-900 text-white hover:bg-slate-800 font-bold shadow-2xl transition-all duration-300 group">
                BUKA CABANG BARU <PlusCircle className="w-5 h-5 ml-2 group-hover:rotate-90 transition-transform" />
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-white/95 backdrop-blur-3xl border-white/70 rounded-[40px] p-0 overflow-hidden shadow-2xl">
              <div className="bg-slate-900 p-8 text-white">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-black tracking-tight">Expand Bisnis Anda</DialogTitle>
                  <DialogDescription className="text-slate-400">Daftarkan lokasi atau unit usaha baru Anda ke dalam ekosistem TokoKu Digital.</DialogDescription>
                </DialogHeader>
              </div>
              <div className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-500 tracking-widest uppercase">Nama Cabang / Toko</label>
                  <Input 
                    placeholder="Contoh: TokoKu Cibaduyut Utama" 
                    value={newStoreName}
                    onChange={e => setNewStoreName(e.target.value)}
                    className="h-14 bg-slate-50 border-slate-200 rounded-2xl focus:ring-sky-500"
                  />
                </div>
                <Button onClick={handleAddStore} disabled={isAddingStore || !newStoreName} className="h-14 w-full rounded-2xl bg-slate-900 hover:bg-slate-800 font-bold text-lg">
                  {isAddingStore ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                  Konfirmasi & Aktifkan Toko
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 3 }).map((_, i) => (
               <Skeleton key={i} className="h-[350px] rounded-[40px] bg-white/50" />
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {stores.map((store) => (
              <Card 
                key={store.id} 
                className="group relative h-[380px] rounded-[40px] border border-white/70 bg-white/90 p-10 overflow-hidden hover:border-sky-500/50 transition-all duration-700 flex flex-col justify-between shadow-panel hover:shadow-2xl cursor-pointer"
                onClick={() => router.push(`/kelola/${store.slug}`)}
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/5 rounded-full blur-[40px] group-hover:bg-sky-500/10 transition-colors" />
                
                <div className="space-y-6">
                  <div className="flex justify-between items-start">
                    <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center shadow-inner">
                       {store.logo_url ? (
                         <img src={store.logo_url} alt="Logo" className="w-full h-full object-contain p-2" />
                       ) : (
                         <Building2 className="w-7 h-7 text-slate-400" />
                       )}
                    </div>
                    <div className="text-[10px] font-bold text-sky-600 px-3 py-1 rounded-full bg-sky-50 border border-sky-100 uppercase tracking-widest">UNIT #{store.id.toString().padStart(4, '0')}</div>
                  </div>
                  
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 group-hover:text-sky-600 transition-colors truncate tracking-tighter">{store.name}</h3>
                    <div className="flex items-center gap-2 mt-2">
                       <div className="flex-1 bg-slate-50 rounded-xl px-4 py-2 text-[10px] font-mono text-slate-500 truncate border border-slate-200 font-bold">
                         /store/{store.slug}/login
                       </div>
                       <button 
                         className="p-2 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors"
                         onClick={(e: React.MouseEvent) => {
                           e.stopPropagation();
                           navigator.clipboard.writeText(`${window.location.origin}/store/${store.slug}/login`);
                           toast({ title: "Link login disalin!" });
                         }}
                       >
                         <Copy className="w-3.5 h-3.5 text-slate-500" />
                       </button>
                    </div>
                  </div>
                </div>

                  <Button 
                    className="h-12 bg-sky-500 hover:bg-sky-600 text-white rounded-2xl font-bold shadow-lg shadow-sky-500/20 group w-full"
                    onClick={(e: React.MouseEvent) => {
                      e.stopPropagation();
                      router.push(`/store/${store.slug}/login` as any);
                    }}
                  >
                    COCKPIT <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
              </Card>
            ))}

            {stores.length === 0 && (
              <div className="col-span-full py-24 flex flex-col items-center justify-center text-center bg-white/50 backdrop-blur-sm rounded-[40px] border-2 border-dashed border-slate-200">
                 <div className="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center mb-6">
                   <StoreIcon className="w-10 h-10 text-slate-400" />
                 </div>
                 <h3 className="text-2xl font-black text-slate-900 tracking-tight">Unit Bisnis Kosong</h3>
                 <p className="text-slate-500 max-w-sm mt-3 font-medium">Anda belum mendaftarkan cabang toko. Silakan perluas ekosistem Anda dengan mengeklik tombol di atas.</p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer Note */}
      <footer className="py-12 text-center text-[10px] font-bold tracking-[0.3em] text-slate-400 uppercase">
         Secure Session Management System • TokoKu Enterprise © 2026
      </footer>
    </div>
  );
}
