"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Store, UserCircle2, Loader2, ArrowLeft, Layers, ShieldCheck, Zap } from "lucide-react";
import { useAppState } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";

export default function GlobalLoginPage() {
  const router = useRouter();
  const { isReady, login, currentUser } = useAppState();
  const { toast } = useToast();
  
  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);

  // Auto-redirect if already logged in for management area
  React.useEffect(() => {
    if (isReady && currentUser) {
      if (currentUser.role === 'manager' || currentUser.role === 'admin') {
        router.replace('/kelola');
      }
    }
  }, [isReady, currentUser, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) return;
    setIsLoading(true);
    const success = await login(username, password);
    setIsLoading(false);
    if (success) {
      toast({ title: "Selamat Datang Kembali", description: "Membuka Pusat Komando TokoKu..." });
    }
  };

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.18),_transparent_32%),radial-gradient(circle_at_bottom_right,_rgba(245,158,11,0.16),_transparent_28%),linear-gradient(180deg,#f3f6ef_0%,#eef2ff_100%)] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Ornaments */}
      <div className="absolute top-0 right-0 w-[50%] h-[50%] bg-sky-500/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[50%] h-[50%] bg-indigo-500/5 blur-[120px] pointer-events-none" />
      
      <div className="absolute top-10 left-10">
        <button 
           onClick={() => router.push('/')} 
           className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors font-bold text-xs tracking-widest uppercase"
        >
          <ArrowLeft className="w-4 h-4" /> Beranda Utama
        </button>
      </div>

      <div className="max-w-md w-full relative z-10">
        <div className="bg-white/80 backdrop-blur-2xl border border-white/70 rounded-[44px] p-12 shadow-panel">
          <div className="flex flex-col items-center text-center mb-10">
            <div className="w-16 h-16 rounded-2xl bg-slate-900 flex items-center justify-center shadow-lg mb-6">
              <Layers className="w-8 h-8 text-white" />
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 border border-sky-100 text-[10px] font-black tracking-[0.2em] text-sky-600 uppercase mb-4">
               Pusat Kendali Bisnis
            </div>
            <h1 className="text-3xl font-black tracking-tighter text-slate-900 leading-[0.9]">Otentikasi <br/><span className="text-sky-600">Manejerial.</span></h1>
            <p className="text-slate-500 mt-4 text-sm font-medium leading-relaxed">Masuk untuk mengelola ekosistem multi-cabang Anda.</p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 tracking-widest uppercase ml-2">ID Pengelola</label>
              <div className="relative">
                <UserCircle2 className="absolute left-4 top-4 h-5 w-5 text-slate-400" />
                <Input
                  className="h-14 pl-12 bg-slate-50 border-slate-100 rounded-2xl focus:ring-slate-900 text-slate-900 font-bold"
                  placeholder="Username / Email"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 tracking-widest uppercase ml-2">Kunci Otoritas</label>
              <div className="relative">
                <KeyRound className="absolute left-4 top-4 h-5 w-5 text-slate-400" />
                <Input
                  type="password"
                  className="h-14 pl-12 bg-slate-50 border-slate-100 rounded-2xl focus:ring-slate-900 text-slate-900"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
            
            <Button 
               className="w-full h-16 bg-slate-900 text-white hover:bg-slate-800 rounded-3xl font-black text-lg shadow-2xl shadow-slate-900/10 transition-all mt-4 active:scale-[0.98]" 
               type="submit" 
               disabled={!isReady || isLoading}
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : "MASUK KE DASHBOARD"}
            </Button>
            
            <div className="text-center">
               <button 
                 type="button" 
                 onClick={() => router.push('/auth/register')} 
                 className="text-[10px] font-black text-slate-400 hover:text-sky-600 transition-colors uppercase tracking-[0.2em]"
               >
                 Daftar Unit Bisnis Baru
               </button>
            </div>
          </form>
        </div>
        
        <div className="mt-8 flex items-center justify-center gap-8 opacity-40 grayscale">
           <ShieldCheck className="w-5 h-5 text-slate-900" />
           <div className="h-4 w-[1px] bg-slate-300" />
           <span className="text-[10px] font-black tracking-widest uppercase text-slate-900">Encryption Active</span>
        </div>
      </div>
    </main>
  );
}
