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
    <main className="min-h-screen bg-[#020617] text-slate-50 flex items-center justify-center p-6 relative overflow-hidden">
      {/* Dynamic Background */}
      <div className="absolute top-[-15%] right-[-10%] w-[50%] h-[50%] rounded-full bg-sky-500/10 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-15%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 blur-[150px] pointer-events-none" />
      
      <div className="absolute top-10 left-10">
        <button 
           onClick={() => router.push('/')} 
           className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors font-bold text-sm tracking-widest uppercase"
        >
          <ArrowLeft className="w-4 h-4" /> Beranda Utama
        </button>
      </div>

      <div className="max-w-md w-full relative z-10">
        <div className="bg-slate-900/40 backdrop-blur-2xl border border-white/10 rounded-[44px] p-10 shadow-2xl">
          <div className="flex flex-col items-center text-center mb-10">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-400 via-indigo-500 to-purple-600 flex items-center justify-center shadow-lg mb-6">
              <Layers className="w-8 h-8 text-white" />
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-[10px] font-black tracking-[0.2em] text-sky-400 uppercase mb-4">
               Pusat Kendali Bisnis
            </div>
            <h1 className="text-3xl font-black tracking-tighter text-white">Otentikasi Manejerial</h1>
            <p className="text-slate-400 mt-2 text-sm font-medium">Masuk untuk mengelola ekosistem multi-cabang Anda.</p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 tracking-widest uppercase ml-2">ID Pengelola</label>
              <div className="relative">
                <UserCircle2 className="absolute left-4 top-4 h-5 w-5 text-slate-500" />
                <Input
                  className="h-14 pl-12 bg-white/5 border-white/10 rounded-2xl focus:ring-sky-500 text-white placeholder:text-slate-600"
                  placeholder="Username / Email"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 tracking-widest uppercase ml-2">Kunci Otoritas</label>
              <div className="relative">
                <KeyRound className="absolute left-4 top-4 h-5 w-5 text-slate-500" />
                <Input
                  type="password"
                  className="h-14 pl-12 bg-white/5 border-white/10 rounded-2xl focus:ring-sky-500 text-white placeholder:text-slate-600"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
            
            <Button 
               className="w-full h-14 bg-sky-500 text-white hover:bg-sky-600 rounded-2xl font-black text-lg shadow-xl shadow-sky-500/20 transition-all mt-4" 
               type="submit" 
               disabled={!isReady || isLoading}
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : "MASUK KE DASHBOARD"}
            </Button>
            
            <div className="text-center">
               <button 
                 type="button" 
                 onClick={() => router.push('/auth/register')} 
                 className="text-xs font-bold text-slate-400 hover:text-sky-400 transition-colors uppercase tracking-widest"
               >
                 Daftar Unit Bisnis Baru
               </button>
            </div>
          </form>
        </div>
        
        <div className="mt-8 flex items-center justify-center gap-8 opacity-40 grayscale">
           <ShieldCheck className="w-5 h-5" />
           <div className="h-4 w-[1px] bg-white/20" />
           <span className="text-[10px] font-black tracking-widest uppercase">Encryption Active</span>
        </div>
      </div>
    </main>
  );
}
