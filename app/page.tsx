"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { 
  ArrowRight, 
  BarChart3, 
  LayoutDashboard, 
  ShieldCheck, 
  ShoppingCart, 
  Zap, 
  ChevronRight,
  PlayCircle,
  Code2,
  Globe,
  MonitorSmartphone,
  CheckCircle2,
  Wifi,
  MousePointerClick,
  Store,
  Sparkles,
  ArrowUpRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppState } from "@/components/providers/app-provider";
import { defaultRouteByRole } from "@/lib/access";

export default function LandingPage() {
  const router = useRouter();
  const { currentUser, isReady } = useAppState();

  const handleDashboardRedirect = () => {
    if (currentUser) {
      router.push(defaultRouteByRole[currentUser.role]);
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 selection:bg-blue-500/20 overflow-hidden relative font-sans scroll-smooth">

      {/* ════════ Subtle Background Orbs ════════ */}
      <div className="absolute top-[-15%] right-[-5%] w-[50%] h-[50%] rounded-full bg-blue-100/60 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-5%] w-[40%] h-[40%] rounded-full bg-amber-100/50 blur-[120px] pointer-events-none" />
      <div className="absolute top-[50%] left-[30%] w-[25%] h-[25%] rounded-full bg-sky-100/40 blur-[100px] pointer-events-none" />

      {/* ════════════════════════════════════════════════════════════════
          NAVBAR — Clean white glass with logo colors
      ════════════════════════════════════════════════════════════════ */}
      <nav className="fixed top-5 inset-x-0 z-50 flex justify-center px-6">
        <div className="w-full max-w-5xl h-[64px] rounded-2xl border border-slate-200/80 bg-white/80 backdrop-blur-2xl flex items-center justify-between px-7 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
          
          {/* Brand */}
          <div className="flex items-center gap-3 group cursor-pointer" onClick={() => router.push('/')}>
            <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 shadow-sm flex items-center justify-center overflow-hidden group-hover:shadow-md group-hover:scale-105 transition-all duration-300">
              <img src="/logo.png" alt="Tokoku" className="w-8 h-8 object-contain" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-lg font-black tracking-tight text-[#0f2b4a]">Tokoku</span>
              <span className="text-[7px] font-bold tracking-[0.25em] text-amber-500 uppercase">Retail Solutions</span>
            </div>
          </div>
          
          {/* Nav Links */}
          <div className="hidden md:flex items-center gap-8 text-[11px] font-semibold tracking-[0.12em] text-slate-400 uppercase">
            <a href="#features" className="hover:text-[#0f2b4a] transition-colors duration-300">Solusi</a>
            <a href="#pricing" className="hover:text-[#0f2b4a] transition-colors duration-300">Harga</a>
            <a href="#" className="hover:text-[#0f2b4a] transition-colors duration-300">Kontak</a>
          </div>

          {/* Auth Buttons */}
          <div className="flex items-center gap-2.5">
            {isReady && currentUser ? (
               <Button className="bg-[#0f2b4a] text-white hover:bg-[#1a3d5c] rounded-xl px-5 h-9 font-bold text-xs shadow-sm" onClick={() => router.push('/kelola')}>
                 Dashboard
               </Button>
            ) : (
               <>
                 <button className="text-[11px] font-semibold tracking-wide text-slate-500 hover:text-[#0f2b4a] px-3 h-9 transition-colors" onClick={() => router.push('/auth/login')}>
                   Masuk
                 </button>
                 <Button className="bg-[#0f2b4a] text-white hover:bg-[#1a3d5c] rounded-xl px-5 h-9 font-bold text-xs shadow-sm active:scale-95 transition-all" onClick={() => router.push('/auth/register')}>
                   Daftar Gratis
                 </Button>
               </>
            )}
          </div>
        </div>
      </nav>

      {/* ════════════════════════════════════════════════════════════════
          HERO SECTION — Clean white with vibrant logo accents
      ════════════════════════════════════════════════════════════════ */}
      <main className="pt-40 pb-20 relative z-10">
        <section className="max-w-6xl mx-auto px-6 text-center flex flex-col items-center">
          
          {/* Pill Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-[11px] font-semibold text-blue-600 mb-10">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="tracking-wide">Platform Manajemen Retail #1 di Indonesia</span>
          </div>
          
          {/* Main Heading */}
          <h1 className="text-5xl md:text-7xl lg:text-[80px] font-black tracking-tight max-w-5xl mb-7 leading-[1.05]">
            <span className="text-[#0f2b4a]">Kelola Semua Toko </span>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-sky-500 to-amber-500">Dalam Satu Klik.</span>
          </h1>
          
          {/* Subtitle */}
          <p className="text-lg md:text-xl text-slate-500 max-w-2xl mb-12 leading-relaxed">
            Automasi inventaris, pantau transaksi <span className="text-blue-600 font-semibold">real-time</span>, dan audit keuangan multi-cabang — semuanya di satu dashboard yang simpel dan powerful.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-4">
            {isReady && currentUser ? (
              <Button size="xl" className="h-14 px-8 text-base rounded-2xl bg-[#0f2b4a] text-white hover:bg-[#1a3d5c] shadow-lg shadow-[#0f2b4a]/15 hover:-translate-y-0.5 transition-all duration-300 font-bold group" onClick={() => router.push(defaultRouteByRole[currentUser.role])}>
                 Buka Dashboard <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            ) : (
              <>
                <Button size="xl" className="h-14 px-8 text-base rounded-2xl bg-[#0f2b4a] text-white hover:bg-[#1a3d5c] shadow-lg shadow-[#0f2b4a]/15 hover:-translate-y-0.5 transition-all duration-300 font-bold group" onClick={() => router.push('/auth/register')}>
                  Mulai Gratis <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
                <button className="flex items-center gap-2 h-14 px-6 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 transition-all font-semibold text-slate-600 hover:text-[#0f2b4a] text-sm" onClick={() => router.push('/auth/login')}>
                   <PlayCircle className="w-4 h-4 text-blue-500" />
                   Masuk Akun
                </button>
              </>
            )}
          </div>

          {/* Trust Row */}
          <div className="mt-20 flex flex-wrap justify-center gap-8 md:gap-14">
             <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.12em] text-slate-400 uppercase">
               <div className="w-6 h-6 rounded-lg bg-blue-50 flex items-center justify-center"><ShieldCheck className="w-3.5 h-3.5 text-blue-500" /></div>
               Enkripsi Data
             </div>
             <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.12em] text-slate-400 uppercase">
               <div className="w-6 h-6 rounded-lg bg-sky-50 flex items-center justify-center"><Wifi className="w-3.5 h-3.5 text-sky-500" /></div>
               Sinkronisasi Real-Time
             </div>
             <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.12em] text-slate-400 uppercase">
               <div className="w-6 h-6 rounded-lg bg-amber-50 flex items-center justify-center"><BarChart3 className="w-3.5 h-3.5 text-amber-500" /></div>
               Analitik Prediktif
             </div>
             <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.12em] text-slate-400 uppercase">
               <div className="w-6 h-6 rounded-lg bg-emerald-50 flex items-center justify-center"><Store className="w-3.5 h-3.5 text-emerald-500" /></div>
               Multi-Cabang
             </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════════
            FEATURES — Card grid with logo blue/amber accents
        ════════════════════════════════════════════════════════════════ */}
        <section id="features" className="max-w-6xl mx-auto px-6 py-28 scroll-mt-28">
           <div className="text-center mb-16">
             <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-100 text-[11px] font-semibold text-amber-600 mb-5">
               <Zap className="w-3.5 h-3.5" /> Fitur Unggulan
             </div>
             <h2 className="text-4xl md:text-5xl font-black text-[#0f2b4a] mb-4 tracking-tight">Semua yang Anda Butuhkan.</h2>
             <p className="text-slate-500 text-lg max-w-xl mx-auto">Infrastruktur korporasi, dalam paket yang mudah dipakai siapa saja.</p>
           </div>

           <div className="grid md:grid-cols-3 gap-5">
             {/* Feature 1 — Dashboard */}
             <div className="md:col-span-2 group relative rounded-3xl border border-slate-100 bg-gradient-to-br from-blue-50/80 to-white p-10 hover:shadow-xl hover:shadow-blue-100/50 transition-all duration-500 overflow-hidden">
                <div className="absolute top-[-20%] right-[-10%] w-60 h-60 bg-blue-100/40 rounded-full blur-[60px] pointer-events-none" />
                <div className="relative z-10">
                   <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center mb-6">
                      <LayoutDashboard className="w-6 h-6 text-blue-600" />
                   </div>
                   <h3 className="text-2xl font-black text-[#0f2b4a] mb-3">Pusat Kendali Manajerial</h3>
                   <p className="text-slate-500 max-w-md leading-relaxed">
                      Kelola cabang, personil kasir, dan supplier dari satu dashboard sentral yang intuitif dan terintegrasi.
                   </p>
                </div>
             </div>

             {/* Feature 2 — Security */}
             <div className="group rounded-3xl border border-slate-100 bg-gradient-to-br from-sky-50/60 to-white p-10 hover:shadow-xl hover:shadow-sky-100/50 transition-all duration-500">
                <div className="w-12 h-12 rounded-2xl bg-sky-100 flex items-center justify-center mb-6">
                   <ShieldCheck className="w-6 h-6 text-sky-600" />
                </div>
                <h3 className="text-xl font-black text-[#0f2b4a] mb-3">Akses Terisolasi</h3>
                <p className="text-slate-500 leading-relaxed text-sm">Setiap gerai beroperasi dalam lingkungan digital terisolasi untuk privasi data antar cabang.</p>
             </div>

             {/* Feature 3 — Stock */}
             <div className="group rounded-3xl border border-slate-100 bg-gradient-to-br from-amber-50/60 to-white p-10 hover:shadow-xl hover:shadow-amber-100/50 transition-all duration-500">
                <div className="w-12 h-12 rounded-2xl bg-amber-100 flex items-center justify-center mb-6">
                   <BarChart3 className="w-6 h-6 text-amber-600" />
                </div>
                <h3 className="text-xl font-black text-[#0f2b4a] mb-3">Stok Otomatis</h3>
                <p className="text-slate-500 leading-relaxed text-sm">Inventaris diperbarui secara otomatis setiap transaksi, menghilangkan risiko selisih stok.</p>
             </div>

             {/* Feature 4 — API */}
             <div className="md:col-span-2 group relative rounded-3xl border border-slate-100 bg-gradient-to-br from-orange-50/50 to-white p-10 hover:shadow-xl hover:shadow-orange-100/50 transition-all duration-500 overflow-hidden flex items-center gap-8">
                <div className="flex-1">
                   <div className="w-12 h-12 rounded-2xl bg-orange-100 flex items-center justify-center mb-6">
                      <Code2 className="w-6 h-6 text-orange-600" />
                   </div>
                   <h3 className="text-2xl font-black text-[#0f2b4a] mb-3">Arsitektur Terbuka (API)</h3>
                   <p className="text-slate-500 max-w-sm leading-relaxed">Hubungkan Tokoku dengan ERP atau sistem lainnya melalui API standar industri yang terdokumentasi.</p>
                </div>
                <div className="hidden lg:flex w-32 h-32 items-center justify-center opacity-[0.08]">
                   <MousePointerClick className="w-full h-full text-orange-500" />
                </div>
             </div>
           </div>
        </section>

        {/* ════════════════════════════════════════════════════════════════
            PRICING — Clean cards with blue/amber accents
        ════════════════════════════════════════════════════════════════ */}
        <section id="pricing" className="max-w-6xl mx-auto px-6 py-28 scroll-mt-28">
           <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-black text-[#0f2b4a] mb-4 tracking-tight">Harga Transparan.</h2>
              <p className="text-slate-500 text-lg max-w-xl mx-auto">Tanpa biaya tersembunyi. Skalakan bisnis Anda kapan saja.</p>
           </div>

           <div className="grid md:grid-cols-3 gap-5 items-stretch">
              {/* Free */}
              <div className="rounded-3xl border border-slate-100 bg-white p-9 hover:shadow-lg hover:shadow-slate-100 transition-all duration-500 flex flex-col">
                 <h3 className="text-xs font-bold text-slate-400 mb-4 tracking-[0.2em] uppercase">Starter</h3>
                 <div className="mb-7">
                    <span className="text-4xl font-black text-[#0f2b4a]">Gratis</span>
                 </div>
                 <div className="space-y-3.5 mb-10 text-sm text-slate-500 flex-1">
                    <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" /> 1 Lokasi Toko</div>
                    <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" /> Hingga 50 Produk</div>
                    <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" /> Laporan Dasar</div>
                 </div>
                 <Button variant="outline" className="w-full h-12 rounded-xl border-slate-200 text-slate-600 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 font-semibold text-sm transition-all" onClick={() => router.push('/auth/register')}>Mulai Gratis</Button>
              </div>

              {/* Pro — Highlighted */}
              <div className="rounded-3xl border-2 border-[#0f2b4a] bg-[#0f2b4a] p-9 shadow-xl shadow-[#0f2b4a]/10 relative flex flex-col md:-my-3">
                 <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-500 to-orange-500 text-white px-4 py-1 text-[9px] font-black tracking-[0.2em] uppercase rounded-full shadow-md">Populer</div>
                 <h3 className="text-xs font-bold text-sky-400 mb-4 tracking-[0.2em] uppercase mt-2">Enterprise Pro</h3>
                 <div className="mb-7 flex items-baseline gap-1.5">
                    <span className="text-4xl font-black text-white">149k</span>
                    <span className="text-sky-300/60 text-sm font-medium">/ bulan</span>
                 </div>
                 <div className="space-y-3.5 mb-10 text-sm text-sky-100/80 flex-1">
                    <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" /> Cabang Tanpa Batas</div>
                    <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" /> Produk Tanpa Batas</div>
                    <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" /> Dashboard Analitik</div>
                    <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" /> Alur Pengadaan & PO</div>
                    <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" /> AI Assistant</div>
                 </div>
                 <Button className="w-full h-12 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-bold text-sm shadow-lg shadow-amber-500/20 transition-all" onClick={() => router.push('/auth/register')}>Pilih Enterprise</Button>
              </div>

              {/* Custom */}
              <div className="rounded-3xl border border-slate-100 bg-white p-9 hover:shadow-lg hover:shadow-slate-100 transition-all duration-500 flex flex-col">
                 <h3 className="text-xs font-bold text-slate-400 mb-4 tracking-[0.2em] uppercase">Custom</h3>
                 <div className="mb-7">
                    <span className="text-4xl font-black text-[#0f2b4a]">Negosiasi</span>
                 </div>
                 <div className="space-y-3.5 mb-10 text-sm text-slate-500 flex-1">
                    <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" /> Server Terdedikasi</div>
                    <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" /> Integrasi ERP Custom</div>
                    <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" /> Konsultasi On-Site</div>
                 </div>
                 <Button variant="outline" className="w-full h-12 rounded-xl border-slate-200 text-slate-600 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 font-semibold text-sm transition-all">Hubungi Kami</Button>
              </div>
           </div>
        </section>

        {/* ════════════════════════════════════════════════════════════════
            CTA BANNER — Gradient blue matching logo
        ════════════════════════════════════════════════════════════════ */}
        <section className="max-w-5xl mx-auto px-6 py-20">
          <div className="relative rounded-[36px] bg-gradient-to-br from-[#0f2b4a] via-[#1a3d5c] to-[#0f2b4a] p-14 md:p-20 text-center overflow-hidden shadow-2xl shadow-[#0f2b4a]/15">
            {/* Decorative orbs */}
            <div className="absolute top-[-30%] right-[-10%] w-[50%] h-[50%] rounded-full bg-sky-500/10 blur-[80px] pointer-events-none" />
            <div className="absolute bottom-[-20%] left-[-10%] w-[40%] h-[40%] rounded-full bg-amber-500/8 blur-[60px] pointer-events-none" />
            
            <div className="relative z-10 space-y-7">
               <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10 flex items-center justify-center mx-auto mb-2">
                 <img src="/logo.png" alt="Tokoku" className="w-10 h-10 object-contain" />
               </div>
               <h2 className="text-4xl md:text-5xl font-black text-white leading-tight tracking-tight">
                  Mulai Digitalisasi <br /> Toko Anda Hari Ini.
               </h2>
               <p className="text-sky-200/70 text-lg max-w-xl mx-auto leading-relaxed">
                  Bergabung bersama ratusan bisnis retail yang telah memodernisasi manajemen mereka bersama Tokoku.
               </p>
               
               <div className="pt-4 flex flex-wrap justify-center gap-4">
                  {isReady && currentUser ? (
                    <Button size="xl" className="h-14 px-10 text-base rounded-2xl bg-white text-[#0f2b4a] hover:bg-amber-50 font-black shadow-xl transition-all hover:-translate-y-0.5" onClick={handleDashboardRedirect}>
                       Buka Dashboard <ArrowUpRight className="w-4 h-4 ml-2" />
                    </Button>
                  ) : (
                    <Button size="xl" className="h-14 px-10 text-base rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-white hover:from-amber-300 hover:to-orange-400 font-black shadow-xl shadow-amber-500/20 transition-all hover:-translate-y-0.5" onClick={() => router.push('/auth/register')}>
                       Daftar Sekarang — Gratis <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  )}
               </div>
            </div>
          </div>
        </section>
      </main>

      {/* ════════════════════════════════════════════════════════════════
          FOOTER — Light minimal
      ════════════════════════════════════════════════════════════════ */}
      <footer className="border-t border-slate-100 py-14 text-center bg-slate-50/50">
         <div className="flex flex-col items-center gap-5">
            <div className="flex items-center gap-2.5">
               <div className="w-8 h-8 rounded-lg bg-white border border-slate-100 shadow-sm flex items-center justify-center overflow-hidden">
                 <img src="/logo.png" alt="Tokoku" className="w-6 h-6 object-contain" />
               </div>
               <span className="text-base font-black tracking-tight text-[#0f2b4a]">Tokoku</span>
               <span className="text-[9px] font-bold tracking-[0.15em] text-amber-500 uppercase">Retail Solutions</span>
            </div>
            <div className="flex gap-8 text-[10px] font-semibold tracking-[0.12em] text-slate-400 uppercase">
               <a href="#" className="hover:text-[#0f2b4a] transition-colors">Privasi</a>
               <a href="#" className="hover:text-[#0f2b4a] transition-colors">Syarat & Ketentuan</a>
               <a href="#" className="hover:text-[#0f2b4a] transition-colors">API Docs</a>
            </div>
            <p className="text-slate-300 text-[10px] tracking-[0.2em] mt-2 uppercase">© 2026 Tokoku Retail Solutions. All rights reserved.</p>
         </div>
      </footer>
    </div>
  );
}
