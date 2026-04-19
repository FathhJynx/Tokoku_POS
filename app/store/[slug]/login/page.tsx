"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { KeyRound, UserCircle2, Loader2, ArrowLeft, ShieldCheck, Zap, ShoppingCart } from "lucide-react";
import { useAppState } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { UserProfile } from "@/types";

export default function StoreLoginPage() {
  const params = useParams();
  const router = useRouter();
  const { isReady } = useAppState();
  const { toast } = useToast();
  
  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);

  const slug = params.slug as string;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) return;
    setIsLoading(true);

    try {
      const res = await fetch(`/api/stores/${slug}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Autentikasi gagal');

      const userProfile = {
        id: data.user.id,
        name: data.user.username,
        role: data.user.role, 
        branch: data.store.name,
        storeId: data.store.id,
        logoUrl: data.store.logo_url
      } as UserProfile;

      window.localStorage.setItem("tokoku-pos-session", JSON.stringify(userProfile));
      
      toast({ title: "Otoritas Diterima", description: `Masuk sebagai ${userProfile.role} di unit ${data.store.name}` });
      
      const targetRoute = userProfile.role === 'manager' ? '/manager' : '/kasir';
      window.location.href = targetRoute;

    } catch (err: any) {
      toast({ title: "Akses Ditolak", description: err.message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex overflow-hidden">
      {/* Left Panel — Store Branding */}
      <div className="hidden lg:flex w-[45%] bg-gradient-to-br from-[#0f2b4a] to-[#1a3d5c] relative overflow-hidden flex-col justify-between p-12">
        <div className="absolute top-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-amber-500/8 blur-[100px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-sky-500/10 blur-[80px]" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-20">
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center overflow-hidden">
              <img src="/logo.png" alt="Tokoku" className="w-8 h-8 object-contain" />
            </div>
            <div>
              <p className="text-white font-black text-lg tracking-tight">Tokoku</p>
              <p className="text-amber-400/70 text-[8px] font-bold tracking-[0.2em] uppercase">Terminal POS</p>
            </div>
          </div>

          <h2 className="text-4xl font-black text-white tracking-tight leading-tight mb-6">
            Akses Terminal <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-sky-300">Operasional.</span>
          </h2>
          <p className="text-sky-200/60 text-base leading-relaxed max-w-sm">
            Login untuk mengakses terminal kasir, dashboard manajer, dan seluruh fitur operasional cabang.
          </p>

          <div className="mt-10 px-5 py-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
            <p className="text-[10px] font-bold text-sky-300/60 tracking-[0.15em] uppercase mb-1">Cabang Aktif</p>
            <p className="text-white font-black text-lg truncate">{slug}</p>
          </div>
        </div>

        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-3 text-white/40 text-xs font-medium">
            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center"><ShoppingCart className="w-4 h-4" /></div>
            Terminal kasir terintegrasi
          </div>
          <div className="flex items-center gap-3 text-white/40 text-xs font-medium">
            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center"><Zap className="w-4 h-4" /></div>
            Pemrosesan transaksi instan
          </div>
          <div className="flex items-center gap-3 text-white/40 text-xs font-medium">
            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center"><ShieldCheck className="w-4 h-4" /></div>
            Akses aman per-cabang
          </div>
        </div>
      </div>

      {/* Right Panel — Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white relative">
        <div className="absolute top-[-10%] right-[-5%] w-[40%] h-[40%] rounded-full bg-sky-50 blur-[80px] pointer-events-none" />
        
        <button 
          onClick={() => router.push('/kelola')} 
          className="absolute top-8 left-8 flex items-center gap-2 text-slate-400 hover:text-[#0f2b4a] transition-colors font-semibold text-xs tracking-wide"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali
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
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-[10px] font-semibold text-blue-600 mb-4">
              Terminal: <span className="font-black uppercase">{slug}</span>
            </div>
            <h1 className="text-3xl font-black tracking-tight text-[#0f2b4a] mb-2">Masuk ke Terminal</h1>
            <p className="text-slate-500 text-sm">Gunakan kredensial yang diberikan oleh manajer Anda.</p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 ml-1">Username</label>
              <div className="relative">
                <UserCircle2 className="absolute left-4 top-3.5 h-5 w-5 text-slate-300" />
                <Input
                  className="h-12 pl-12 bg-slate-50 border-slate-200 rounded-xl focus:ring-[#0f2b4a] text-slate-900 font-medium"
                  placeholder="Username Anda"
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
              Masuk ke Terminal
            </Button>
          </form>
        </div>
      </div>
    </main>
  );
}
