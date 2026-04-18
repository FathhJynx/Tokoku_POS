"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { 
  Copy, 
  Plus, 
  Store as StoreIcon, 
  LogOut, 
  ArrowRight, 
  Loader2,
  Building2,
  ShieldCheck,
  PlusCircle,
  ChevronRight
} from "lucide-react";
import { useAppState } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
    <div className="min-h-screen bg-white text-slate-900 relative overflow-hidden flex flex-col">
      {/* Background */}
      <div className="absolute top-[-15%] right-[-5%] w-[50%] h-[50%] rounded-full bg-blue-50 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-5%] w-[40%] h-[40%] rounded-full bg-amber-50 blur-[100px] pointer-events-none" />

      {/* Header */}
      <header className="fixed top-0 inset-x-0 z-50 flex justify-center px-6 pt-5">
        <div className="w-full max-w-6xl h-16 rounded-2xl border border-slate-200/80 bg-white/80 backdrop-blur-2xl flex items-center justify-between px-7 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white border border-slate-100 shadow-sm flex items-center justify-center overflow-hidden">
              <img src="/logo.png" alt="Tokoku" className="w-7 h-7 object-contain" />
            </div>
            <div>
              <h1 className="text-base font-black tracking-tight text-[#0f2b4a] leading-none">Tokoku</h1>
              <p className="text-[8px] font-bold tracking-[0.2em] text-amber-500 uppercase mt-0.5">Unit Management</p>
            </div>
          </div>
          <div className="flex items-center gap-5 text-sm">
             <div className="hidden md:flex items-center gap-2 text-slate-500 border-r border-slate-100 pr-5">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
                <span className="font-semibold text-[#0f2b4a] text-xs">{currentUser?.name}</span>
             </div>
             <button onClick={logout} className="flex items-center gap-1.5 text-slate-400 hover:text-red-500 transition-colors text-xs font-semibold">
                <LogOut className="w-3.5 h-3.5" /> Keluar
             </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-6 pt-32 pb-20 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
             <h2 className="text-4xl font-black tracking-tight text-[#0f2b4a] mb-2">Unit Bisnis Anda</h2>
             <p className="text-slate-500 max-w-md text-sm leading-relaxed">Kelola cabang toko, tambah unit baru, dan akses terminal POS dari sini.</p>
          </div>
          
          <Dialog>
            <DialogTrigger asChild>
              <Button className="h-11 px-6 rounded-xl bg-[#0f2b4a] text-white hover:bg-[#1a3d5c] font-bold text-xs shadow-md shadow-[#0f2b4a]/10 transition-all group">
                <PlusCircle className="w-4 h-4 mr-2 group-hover:rotate-90 transition-transform" /> Tambah Cabang
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-white border-slate-200 rounded-2xl p-0 overflow-hidden shadow-xl">
              <div className="bg-[#0f2b4a] p-7 text-white">
                <DialogHeader>
                  <DialogTitle className="text-xl font-black tracking-tight">Buka Cabang Baru</DialogTitle>
                  <DialogDescription className="text-sky-200/50">Daftarkan lokasi usaha baru ke dalam ekosistem Tokoku.</DialogDescription>
                </DialogHeader>
              </div>
              <div className="p-7 space-y-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 ml-1">Nama Cabang</label>
                  <Input 
                    placeholder="Contoh: Tokoku Cibaduyut" 
                    value={newStoreName}
                    onChange={e => setNewStoreName(e.target.value)}
                    className="h-12 bg-slate-50 border-slate-200 rounded-xl focus:ring-[#0f2b4a]"
                  />
                </div>
                <Button onClick={handleAddStore} disabled={isAddingStore || !newStoreName} className="h-12 w-full rounded-xl bg-[#0f2b4a] hover:bg-[#1a3d5c] font-bold text-sm">
                  {isAddingStore ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  Aktifkan Cabang
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 3 }).map((_, i) => (
               <Skeleton key={i} className="h-[280px] rounded-2xl bg-slate-50" />
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {stores.map((store) => (
              <Card 
                key={store.id} 
                className="group relative rounded-2xl border border-slate-100 bg-white p-7 overflow-hidden hover:shadow-lg hover:shadow-blue-50 transition-all duration-500 flex flex-col justify-between cursor-pointer"
                onClick={() => router.push(`/kelola/${store.slug}`)}
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50/50 rounded-full blur-[30px] group-hover:bg-blue-50 transition-colors pointer-events-none" />
                
                <div className="space-y-5 relative z-10">
                  <div className="flex justify-between items-start">
                    <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center">
                       {store.logo_url ? (
                         <img src={store.logo_url} alt="Logo" className="w-full h-full object-contain p-2 rounded-xl" />
                       ) : (
                         <Building2 className="w-6 h-6 text-slate-300" />
                       )}
                    </div>
                    <div className="text-[10px] font-semibold text-blue-500 px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-100">
                      #{store.id.toString().padStart(4, '0')}
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-black text-[#0f2b4a] group-hover:text-blue-600 transition-colors truncate tracking-tight">{store.name}</h3>
                    <div className="flex items-center gap-2 mt-2">
                       <div className="flex-1 bg-slate-50 rounded-lg px-3 py-1.5 text-[10px] font-mono text-slate-400 truncate border border-slate-100">
                         /store/{store.slug}/login
                       </div>
                       <button 
                         className="p-1.5 bg-slate-50 rounded-lg border border-slate-100 hover:bg-blue-50 hover:border-blue-200 transition-colors"
                         onClick={(e: React.MouseEvent) => {
                           e.stopPropagation();
                           navigator.clipboard.writeText(`${window.location.origin}/store/${store.slug}/login`);
                           toast({ title: "Link login disalin!" });
                         }}
                       >
                         <Copy className="w-3 h-3 text-slate-400" />
                       </button>
                    </div>
                  </div>
                </div>

                <Button 
                  className="h-10 bg-[#0f2b4a] hover:bg-[#1a3d5c] text-white rounded-xl font-semibold text-xs shadow-sm w-full mt-6 group/btn"
                  onClick={(e: React.MouseEvent) => {
                    e.stopPropagation();
                    router.push(`/store/${store.slug}/login` as any);
                  }}
                >
                  Buka Terminal <ArrowRight className="w-3.5 h-3.5 ml-1.5 group-hover/btn:translate-x-1 transition-transform" />
                </Button>
              </Card>
            ))}

            {stores.length === 0 && (
              <div className="col-span-full py-20 flex flex-col items-center justify-center text-center bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                 <div className="w-16 h-16 bg-white rounded-2xl border border-slate-100 flex items-center justify-center mb-5 shadow-sm">
                   <StoreIcon className="w-8 h-8 text-slate-300" />
                 </div>
                 <h3 className="text-xl font-black text-[#0f2b4a] tracking-tight">Belum Ada Cabang</h3>
                 <p className="text-slate-400 max-w-sm mt-2 text-sm">Klik "Tambah Cabang" untuk membuat unit bisnis pertama Anda.</p>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="py-8 text-center text-[10px] font-semibold tracking-[0.15em] text-slate-300 uppercase">
         © 2026 Tokoku Retail Solutions
      </footer>
    </div>
  );
}
