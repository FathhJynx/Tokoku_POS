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

      toast({ title: "Akun Manager Berhasil Dibuat!", description: "Mengarahkan ke Dashboard..." });
      
      // Auto-login
      const loggedIn = await login(username, password);
      // login method in app-provider triggers router.push automatically if successful.
      if (!loggedIn) {
         router.push('/auth/login');
      }
    } catch (err: any) {
      toast({ title: "Pendaftaran Gagal", description: err.message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    if (isReady && currentUser) {
      router.replace(currentUser.role === 'manager' ? '/kelola' : '/kasir');
    }
  }, [isReady, currentUser, router]);

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="absolute top-6 left-6">
        <Button variant="ghost" onClick={() => router.push('/')} className="text-slate-500">
          <ArrowLeft className="w-4 h-4 mr-2" /> Halaman Utama
        </Button>
      </div>

      <div className="max-w-md w-full bg-white rounded-3xl shadow-panel border border-slate-200 p-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Buka Cabang Pertama</h1>
        <p className="text-slate-500 mb-8 text-sm">Masuk ke pasar retail menggunakan ekosistem TokoKu dalam waktu kurang dari 1 menit.</p>

        <form onSubmit={handleRegister} className="space-y-4">
          <div className="space-y-2">
             <label className="text-sm font-medium">Nama Toko *</label>
             <div className="relative">
               <Store className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
               <Input className="h-11 pl-9 bg-slate-50" placeholder="Contoh: Toko Berkah Jaya" value={storeName} onChange={(e) => setStoreName(e.target.value)} />
             </div>
          </div>
          <div className="space-y-2">
             <label className="text-sm font-medium">Email Pemilik *</label>
             <div className="relative">
               <Mail className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
               <Input type="email" className="h-11 pl-9 bg-slate-50" placeholder="owner@tokoku.com" value={email} onChange={(e) => setEmail(e.target.value)} />
             </div>
          </div>
          <div className="space-y-2">
             <label className="text-sm font-medium">Username *</label>
             <div className="relative">
               <UserCircle2 className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
               <Input className="h-11 pl-9 bg-slate-50" placeholder="johndoe" value={username} onChange={(e) => setUsername(e.target.value)} />
             </div>
          </div>
          <div className="space-y-2 mb-2">
             <label className="text-sm font-medium">Password *</label>
             <div className="relative">
               <KeyRound className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
               <Input type="password" className="h-11 pl-9 bg-slate-50" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
             </div>
          </div>
          
          <Button className="w-full h-11 bg-sky-600 hover:bg-sky-700 text-white mt-8" type="submit" disabled={!isReady || isLoading}>
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Daftar Sekarang
          </Button>
          
          <p className="text-center text-sm text-slate-500 mt-6">
            Sudah memiliki akun? <button type="button" onClick={() => router.push('/auth/login')} className="text-sky-600 font-semibold underline-offset-4 hover:underline">Masuk disini</button>
          </p>
        </form>
      </div>
    </main>
  );
}
