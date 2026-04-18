"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Mail, Store, UserCircle2, Loader2, ArrowLeft } from "lucide-react";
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
      
      // Redirect to login as requested by user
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
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.18),_transparent_32%),radial-gradient(circle_at_bottom_right,_rgba(245,158,11,0.16),_transparent_28%),linear-gradient(180deg,#f3f6ef_0%,#eef2ff_100%)] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Ornaments */}
      <div className="absolute top-0 right-0 w-[50%] h-[50%] bg-sky-500/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[50%] h-[50%] bg-indigo-500/5 blur-[120px] pointer-events-none" />

      <div className="absolute top-10 left-10">
        <Button variant="ghost" onClick={() => router.push('/')} className="text-slate-500 font-bold tracking-widest uppercase text-xs">
          <ArrowLeft className="w-4 h-4 mr-2" /> Halaman Utama
        </Button>
      </div>

      <div className="max-w-xl w-full relative z-10">
        <div className="bg-white/80 backdrop-blur-2xl border border-white/70 rounded-[44px] p-12 shadow-panel">
          <div className="flex flex-col items-center text-center mb-10">
             <div className="w-16 h-16 rounded-2xl bg-slate-900 flex items-center justify-center shadow-lg mb-6">
                <Store className="w-8 h-8 text-white" />
             </div>
             <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 border border-sky-100 text-[10px] font-black tracking-[0.2em] text-sky-600 uppercase mb-4">
                Pendaftaran Mitra Baru
             </div>
             <h1 className="text-4xl font-black tracking-tighter text-slate-900 leading-[0.9]">Mulai Ekosistem <br/><span className="text-sky-600">Bisnis Anda.</span></h1>
             <p className="text-slate-500 mt-4 text-base font-medium max-w-sm leading-relaxed">Kelola unit usaha Anda dalam infrastruktur Point of Sales yang terintegrasi penuh.</p>
          </div>

          <form onSubmit={handleRegister} className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4 md:col-span-2">
               <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 tracking-widest uppercase ml-2">Identitas Bisnis / Nama Toko</label>
                  <div className="relative">
                    <Store className="pointer-events-none absolute left-4 top-4 h-5 w-5 text-slate-400" />
                    <Input className="h-14 pl-12 bg-slate-50 border-slate-100 rounded-2xl focus:ring-slate-900 font-bold text-slate-900" placeholder="e.g. Toko Berkah Utama" value={storeName} onChange={(e) => setStoreName(e.target.value)} />
                  </div>
               </div>
            </div>

            <div className="space-y-2">
               <label className="text-[10px] font-black text-slate-400 tracking-widest uppercase ml-2">Email Pemilik</label>
               <div className="relative">
                 <Mail className="pointer-events-none absolute left-4 top-4 h-5 w-5 text-slate-400" />
                 <Input type="email" className="h-14 pl-12 bg-slate-50 border-slate-100 rounded-2xl focus:ring-slate-900 font-medium" placeholder="owner@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} />
               </div>
            </div>

            <div className="space-y-2">
               <label className="text-[10px] font-black text-slate-400 tracking-widest uppercase ml-2">Username Admin</label>
               <div className="relative">
                 <UserCircle2 className="pointer-events-none absolute left-4 top-4 h-5 w-5 text-slate-400" />
                 <Input className="h-14 pl-12 bg-slate-50 border-slate-100 rounded-2xl focus:ring-slate-900 font-bold" placeholder="johndoe_admin" value={username} onChange={(e) => setUsername(e.target.value)} />
               </div>
            </div>

            <div className="space-y-2 md:col-span-2">
               <label className="text-[10px] font-black text-slate-400 tracking-widest uppercase ml-2">Kunci Otoritas (Password)</label>
               <div className="relative">
                 <KeyRound className="pointer-events-none absolute left-4 top-4 h-5 w-5 text-slate-400" />
                 <Input type="password" className="h-14 pl-12 bg-slate-50 border-slate-100 rounded-2xl focus:ring-slate-900" placeholder="••••••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
               </div>
            </div>
            
            <Button className="md:col-span-2 w-full h-16 bg-slate-900 hover:bg-slate-800 text-white mt-4 rounded-3xl font-black text-lg shadow-2xl shadow-slate-900/10 transition-all active:scale-[0.98]" type="submit" disabled={!isReady || isLoading}>
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : "AKTIFKAN UNIT BISNIS"}
            </Button>
            
            <div className="md:col-span-2 text-center mt-4">
              <p className="text-xs font-bold text-slate-400 tracking-tight">
                Sudah memiliki otorisasi? <button type="button" onClick={() => router.push('/auth/login')} className="text-sky-600 font-black hover:text-sky-700 transition-colors uppercase ml-1">Masuk Sekarang</button>
              </p>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
