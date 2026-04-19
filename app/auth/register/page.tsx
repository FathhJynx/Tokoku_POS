"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Mail, Store, UserCircle2, Loader2, ArrowLeft, ShoppingCart, BarChart3, ShieldCheck } from "lucide-react";
import { useAppState } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";

export default function RegisterPage() {
  const router = useRouter();
  const { isReady, login, currentUser } = useAppState();
  const { toast } = useToast();
  
  const [storeName, setStoreName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeName || !email || !username || !password) {
      toast({ title: "Form tidak lengkap", description: "Lengkapi semua data." });
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ storeName, email, username, password })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Gagal mendaftar');
      }

      toast({ title: "Pendaftaran Berhasil!", description: "Silakan login menggunakan akun Anda." });
      router.push('/auth/login');
    } catch (err: any) {
      toast({ title: "Pendaftaran Gagal", description: err.message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    if (isReady && currentUser) {
      router.replace(currentUser.role === 'manager' || currentUser.role === 'admin' ? '/kelola' : '/kasir');
    }
  }, [isReady, currentUser, router]);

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
            Mulai Bisnis <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-400">Digital Anda.</span>
          </h2>
          <p className="text-sky-200/60 text-base leading-relaxed max-w-sm">
            Daftarkan toko Anda dan dapatkan akses ke sistem POS modern dengan fitur multi-cabang, inventaris otomatis, dan laporan keuangan.
          </p>
        </div>

        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-3 text-white/40 text-xs font-medium">
            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center"><ShoppingCart className="w-4 h-4" /></div>
            Terminal kasir terintegrasi
          </div>
          <div className="flex items-center gap-3 text-white/40 text-xs font-medium">
            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center"><BarChart3 className="w-4 h-4" /></div>
            Dashboard analitik real-time
          </div>
          <div className="flex items-center gap-3 text-white/40 text-xs font-medium">
            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center"><ShieldCheck className="w-4 h-4" /></div>
            Isolasi data antar cabang
          </div>
        </div>
      </div>

      {/* Right Panel — Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white relative overflow-auto">
        <div className="absolute top-[-10%] right-[-5%] w-[40%] h-[40%] rounded-full bg-amber-50 blur-[80px] pointer-events-none" />
        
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
            <h1 className="text-3xl font-black tracking-tight text-[#0f2b4a] mb-2">Daftar Gratis</h1>
            <p className="text-slate-500 text-sm">Buat akun dan mulai kelola toko Anda.</p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 ml-1">Nama Toko</label>
              <div className="relative">
                <Store className="pointer-events-none absolute left-4 top-3.5 h-5 w-5 text-slate-300" />
                <Input className="h-12 pl-12 bg-slate-50 border-slate-200 rounded-xl focus:ring-[#0f2b4a] font-medium text-slate-900" placeholder="Toko Berkah Utama" value={storeName} onChange={(e) => setStoreName(e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 ml-1">Email</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-4 top-3.5 h-5 w-5 text-slate-300" />
                  <Input type="email" className="h-12 pl-12 bg-slate-50 border-slate-200 rounded-xl focus:ring-[#0f2b4a] font-medium" placeholder="email@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 ml-1">Username</label>
                <div className="relative">
                  <UserCircle2 className="pointer-events-none absolute left-4 top-3.5 h-5 w-5 text-slate-300" />
                  <Input className="h-12 pl-12 bg-slate-50 border-slate-200 rounded-xl focus:ring-[#0f2b4a] font-medium" placeholder="admin_toko" value={username} onChange={(e) => setUsername(e.target.value)} />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 ml-1">Password</label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-4 top-3.5 h-5 w-5 text-slate-300" />
                <Input type="password" className="h-12 pl-12 bg-slate-50 border-slate-200 rounded-xl focus:ring-[#0f2b4a]" placeholder="••••••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
            </div>
            
            <Button className="w-full h-12 bg-[#0f2b4a] hover:bg-[#1a3d5c] text-white rounded-xl font-bold text-sm shadow-md shadow-[#0f2b4a]/10 transition-all active:scale-[0.98] mt-2" type="submit" disabled={!isReady || isLoading}>
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Buat Akun
            </Button>
            
            <p className="text-center text-sm text-slate-400">
              Sudah punya akun?{" "}
              <button type="button" onClick={() => router.push('/auth/login')} className="text-blue-600 font-semibold hover:text-blue-700 transition-colors">
                Masuk
              </button>
            </p>
          </form>
        </div>
      </div>
    </main>
  );
}
