"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { KeyRound, UserCircle2, Loader2, ArrowLeft, ShieldCheck, BarChart3, Store, Wifi } from "lucide-react";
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
      toast({ title: "Selamat Datang Kembali", description: "Membuka Dashboard Tokoku..." });
    }
  };

  return (
    <main className="min-h-screen flex overflow-hidden">
      {/* Left Panel — Branding */}
      <div className="hidden lg:flex w-[45%] bg-[#0f2b4a] relative overflow-hidden flex-col justify-between p-12">
        <div className="absolute top-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-sky-500/10 blur-[100px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-amber-500/8 blur-[80px]" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-20">
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center overflow-hidden">
              <img src="/logo.png" alt="Tokoku" className="w-8 h-8 object-contain" />
            </div>
            <div>
              <p className="text-white font-black text-lg tracking-tight">Tokoku</p>
              <p className="text-amber-400/70 text-[8px] font-bold tracking-[0.2em] uppercase">Retail Solutions</p>
            </div>
          </div>

          <h2 className="text-4xl font-black text-white tracking-tight leading-tight mb-6">
            Pusat Kendali <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-amber-400">Bisnis Anda.</span>
          </h2>
          <p className="text-sky-200/60 text-base leading-relaxed max-w-sm">
            Masuk untuk mengelola inventaris, pantau transaksi real-time, dan audit keuangan multi-cabang.
          </p>
        </div>

        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-3 text-white/40 text-xs font-medium">
            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center"><ShieldCheck className="w-4 h-4" /></div>
            Enkripsi data end-to-end
          </div>
          <div className="flex items-center gap-3 text-white/40 text-xs font-medium">
            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center"><Wifi className="w-4 h-4" /></div>
            Sinkronisasi real-time
          </div>
          <div className="flex items-center gap-3 text-white/40 text-xs font-medium">
            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center"><BarChart3 className="w-4 h-4" /></div>
            Analitik prediktif
          </div>
        </div>
      </div>

      {/* Right Panel — Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white relative">
        <div className="absolute top-[-10%] right-[-5%] w-[40%] h-[40%] rounded-full bg-blue-50 blur-[80px] pointer-events-none" />
        
        <button 
          onClick={() => router.push('/')} 
          className="absolute top-8 left-8 flex items-center gap-2 text-slate-400 hover:text-[#0f2b4a] transition-colors font-semibold text-xs tracking-wide"
        >
          <ArrowLeft className="w-4 h-4" /> Beranda
        </button>

        <div className="w-full max-w-md relative z-10">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 shadow-sm flex items-center justify-center overflow-hidden">
              <img src="/logo.png" alt="Tokoku" className="w-8 h-8 object-contain" />
            </div>
            <span className="text-lg font-black tracking-tight text-[#0f2b4a]">Tokoku</span>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-black tracking-tight text-[#0f2b4a] mb-2">Masuk ke Dashboard</h1>
            <p className="text-slate-500 text-sm">Kelola ekosistem multi-cabang Anda.</p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 ml-1">Username</label>
              <div className="relative">
                <UserCircle2 className="absolute left-4 top-3.5 h-5 w-5 text-slate-300" />
                <Input
                  className="h-12 pl-12 bg-slate-50 border-slate-200 rounded-xl focus:ring-[#0f2b4a] text-slate-900 font-medium"
                  placeholder="username atau email"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>
            
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 ml-1">Password</label>
              <div className="relative">
                <KeyRound className="absolute left-4 top-3.5 h-5 w-5 text-slate-300" />
                <Input
                  type="password"
                  className="h-12 pl-12 bg-slate-50 border-slate-200 rounded-xl focus:ring-[#0f2b4a] text-slate-900"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
            
            <Button 
               className="w-full h-12 bg-[#0f2b4a] text-white hover:bg-[#1a3d5c] rounded-xl font-bold text-sm shadow-md shadow-[#0f2b4a]/10 transition-all active:scale-[0.98]" 
               type="submit" 
               disabled={!isReady || isLoading}
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Masuk
            </Button>
            
            <p className="text-center text-sm text-slate-400">
              Belum punya akun?{" "}
              <button type="button" onClick={() => router.push('/auth/register')} className="text-blue-600 font-semibold hover:text-blue-700 transition-colors">
                Daftar Gratis
              </button>
            </p>
          </form>
        </div>
      </div>
    </main>
  );
}
