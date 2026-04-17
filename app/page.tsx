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
  CircleSlash2,
  Cpu,
  Layers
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
    <div className="min-h-screen bg-[#020617] text-slate-50 selection:bg-sky-500/30 overflow-hidden relative font-sans">
      {/* Dynamic Background Elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-sky-600/10 blur-[150px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-600/10 blur-[150px] pointer-events-none animate-pulse shadow-2xl" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/grid-me.png')] opacity-[0.03] pointer-events-none" />

      {/* Floating Glass Navbar */}
      <nav className="fixed top-6 inset-x-0 z-50 flex justify-center px-6">
        <div className="w-full max-w-5xl h-16 rounded-3xl border border-white/10 bg-slate-950/40 backdrop-blur-2xl flex items-center justify-between px-8 shadow-2xl shadow-sky-500/5">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-400 via-indigo-500 to-purple-600 flex items-center justify-center shadow-lg group-hover:rotate-12 transition-all duration-500">
                <Layers className="w-6 h-6 text-white" />
              </div>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-white flex items-center justify-center">
                 <Cpu className="w-2.5 h-2.5 text-indigo-600" />
              </div>
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-xl font-black tracking-tighter text-white">TOKOKU</span>
              <span className="text-[8px] font-bold tracking-[0.2em] text-sky-400">ECOSYSTEM</span>
            </div>
          </div>
          
          <div className="hidden md:flex items-center gap-8 text-sm font-semibold tracking-wide text-slate-400">
            <a href="#features" className="hover:text-white transition-colors">SOLUSI</a>
            <a href="#pricing" className="hover:text-white transition-colors">HARGA</a>
            <a href="#" className="hover:text-white transition-colors">KONTAK</a>
          </div>

          <div className="flex items-center gap-3">
            {isReady && currentUser ? (
               <div className="flex gap-2">
                 {currentUser.role === 'manager' && (
                    <Button variant="outline" className="border-white/10 text-black hover:bg-white/5 rounded-2xl px-5 h-10 font-bold transition-all" onClick={() => router.push('/kelola')}>
                      Kelola Bisnis
                    </Button>
                 )}
               </div>
            ) : (
               <>
                 <button className="text-xs font-bold tracking-widest text-slate-300 hover:text-white px-4 h-10 transition-colors uppercase" onClick={() => router.push('/auth/login')}>
                   Masuk
                 </button>
                 <Button className="bg-sky-500 text-white hover:bg-sky-400 rounded-2xl px-6 h-10 font-bold transition-all shadow-xl active:scale-95 shadow-sky-500/20" onClick={() => router.push('/auth/register')}>
                   DAFTAR
                 </Button>
               </>
            )}
          </div>
        </div>
      </nav>

      <main className="pt-40 pb-20 relative z-10">
        {/* Futuristic Hero Section */}
        <section className="max-w-7xl mx-auto px-6 text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-bold text-sky-400 mb-10 backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-sky-400 animate-ping" />
            <span className="tracking-[0.2em] uppercase">Infrastruktur Manajemen Retail Terpadu</span>
          </div>
          
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter max-w-6xl mb-8 leading-[0.9] text-white">
            Transformasi Digital <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-indigo-400 to-purple-400 animate-gradient-x">Manajemen Multi-Cabang.</span>
          </h1>
          
          <p className="text-lg md:text-xl text-slate-300 max-w-3xl mb-14 leading-relaxed font-medium opacity-80">
            Satu pusat kendali untuk mengelola seluruh rantai bisnis Anda dengan efisiensi maksimal. 
            Automasi inventaris, pemantauan transaksi *real-time*, dan audit keuangan dalam satu ekosistem yang aman.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            {isReady && currentUser ? (
              <div className="flex flex-wrap justify-center gap-4">
                 {currentUser.role === 'manager' && (
                    <Button size="xl" className="h-16 px-10 text-lg rounded-[20px] bg-sky-600 hover:bg-sky-700 text-white shadow-[0_20px_40px_rgba(14,165,233,0.3)] hover:-translate-y-1 transition-all duration-300 font-black group" onClick={() => router.push('/kelola')}>
                       KELOLA UNIT BISNIS <LayoutDashboard className="w-5 h-5 ml-2" />
                    </Button>
                 )}
              </div>
            ) : (
              <Button size="xl" className="h-16 px-10 text-lg rounded-[20px] bg-white text-slate-950 hover:bg-sky-500 hover:text-white shadow-[0_20px_40px_rgba(255,255,255,0.1)] hover:-translate-y-1 transition-all duration-300 font-black group" onClick={() => router.push('/auth/register')}>
                MULAI IMPLEMENTASI DIGITAL <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            )}
            
            {!currentUser && (
               <button className="flex items-center gap-2.5 h-16 px-8 rounded-[20px] border border-white/10 bg-white/5 hover:bg-white/10 transition-all font-bold" onClick={() => router.push('/auth/login')}>
                  <PlayCircle className="w-5 h-5 text-sky-400" />
                  Masuk Akun
               </button>
            )}
          </div>

          {/* Value Tags */}
          <div className="mt-20 flex flex-wrap justify-center gap-8 md:gap-16 opacity-40">
             <div className="flex items-center gap-2 text-[10px] font-black tracking-widest"><ShieldCheck className="w-4 h-4" /> ENKRIPSI DATA END-TO-END</div>
             <div className="flex items-center gap-2 text-[10px] font-black tracking-widest"><MonitorSmartphone className="w-4 h-4" /> AKSESIBILITAS MULTI-PLATFORM</div>
             <div className="flex items-center gap-2 text-[10px] font-black tracking-widest"><BarChart3 className="w-4 h-4" /> ANALITIK PREDIKTIF</div>
          </div>
        </section>

        {/* Bento Layout Section */}
        <section id="features" className="max-w-7xl mx-auto px-6 py-32">
           <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-16">
             <div className="space-y-4 text-left">
               <h2 className="text-4xl md:text-5xl font-black text-white leading-tight">Solusi Operasional <br/> Skala Korporasi.</h2>
               <div className="h-1 w-32 bg-sky-500 rounded-full" />
             </div>
             <p className="text-slate-400 max-w-sm text-lg text-left md:text-right">Infrastruktur yang dirancang untuk menjaga stabilitas data pada volume transaksi yang masif.</p>
           </div>

           <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
             <div className="md:col-span-2 group relative h-[450px] rounded-[30px] border border-white/10 bg-gradient-to-br from-slate-950 to-black p-12 overflow-hidden hover:border-sky-500/50 transition-all duration-700">
                <div className="absolute top-[-20%] right-[-10%] w-80 h-80 bg-sky-500/10 rounded-full blur-[80px]" />
                <div className="h-full flex flex-col justify-end">
                   <div className="w-14 h-14 rounded-2xl bg-sky-500/20 flex items-center justify-center mb-8">
                      <LayoutDashboard className="w-7 h-7 text-sky-400" />
                   </div>
                   <h3 className="text-3xl font-black text-white mb-4">Pusat Kendali Manajerial</h3>
                   <p className="text-slate-400 text-lg max-w-lg">
                      Kelola seluruh profil cabang toko, personil kasir, dan mitra pemasok Anda melalui satu antarmuka sentral yang intuitif dan terintegrasi secara penuh.
                   </p>
                </div>
             </div>

             <div className="group rounded-[30px] border border-white/10 bg-slate-900/20 p-10 hover:border-indigo-500/50 transition-all duration-700 flex flex-col">
                <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 flex items-center justify-center mb-10">
                   <ShieldCheck className="w-7 h-7 text-indigo-400" />
                </div>
                <h3 className="text-2xl font-black text-white mb-4">Akses Terisolasi</h3>
                <p className="text-slate-400">Setiap gerai beroperasi dalam ekosistem yang terisolasi secara digital untuk menjamin privasi dan keamanan data antar cabang bisnis Anda.</p>
             </div>

             <div className="group rounded-[30px] border border-white/10 bg-slate-900/20 p-10 hover:border-emerald-500/50 transition-all duration-700">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 flex items-center justify-center mb-10">
                   <BarChart3 className="w-7 h-7 text-emerald-400" />
                </div>
                <h3 className="text-2xl font-black text-white mb-4">Integrasi Stok Mutakhir</h3>
                <p className="text-slate-400">Pembaruan inventaris dilakukan secara otomasi dalam satuan milidetik pasca transaksi, mengeliminasi risiko diskrepansi stok fisik.</p>
             </div>

             <div className="md:col-span-2 group relative rounded-[30px] border border-white/10 bg-gradient-to-br from-slate-950 to-black p-12 overflow-hidden hover:border-purple-500/50 transition-all duration-700 flex items-center">
                <div className="flex-1">
                   <div className="w-14 h-14 rounded-2xl bg-purple-500/20 flex items-center justify-center mb-8">
                      <Code2 className="w-7 h-7 text-purple-400" />
                   </div>
                   <h3 className="text-3xl font-black text-white mb-4">Arsitektur Terbuka (API)</h3>
                   <p className="text-slate-400 text-lg max-w-sm">Hubungkan TokoKu dengan sistem ERP eksternal atau aplikasi pihak ketiga melalui dokumentasi API standar industri yang komprehensif.</p>
                </div>
                <div className="hidden lg:block w-1/3 opacity-20 transform rotate-12">
                   <Cpu className="w-48 h-48 text-white" />
                </div>
             </div>
           </div>
        </section>

        {/* Pricing Section (Formal Language) */}
        <section id="pricing" className="max-w-7xl mx-auto px-6 py-32 text-center">
           <div className="mb-20">
              <h2 className="text-4xl md:text-5xl font-black text-white mb-6">Investasi Berkelanjutan.</h2>
              <p className="text-slate-400 text-lg max-w-2xl mx-auto">Kami menawarkan struktur pembiayaan yang transparan tanpa biaya tersembunyi untuk mendukung skalabilitas bisnis Anda.</p>
           </div>

           <div className="grid md:grid-cols-3 gap-8 items-center text-left">
              <div className="rounded-[40px] border border-white/5 bg-slate-900/20 p-10 group">
                 <h3 className="text-lg font-bold text-slate-500 mb-4 tracking-widest uppercase">Edisi Inisiasi</h3>
                 <div className="flex items-baseline gap-1 mb-8">
                    <span className="text-4xl font-black text-white">Bebas Biaya</span>
                 </div>
                 <div className="space-y-4 mb-10 text-sm text-slate-400">
                    <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-sky-500" /> Satu Lokasi Operasional</div>
                    <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-sky-500" /> Katalog hingga 50 SKU</div>
                    <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-sky-500" /> Laporan Standar</div>
                 </div>
                 <Button variant="outline" className="w-full h-14 rounded-2xl text-black border-white/10">Registrasi Dasar</Button>
              </div>

              <div className="rounded-[40px] border-2 border-sky-500 bg-slate-900 p-12 shadow-2xl relative md:scale-105">
                 <div className="absolute top-0 right-0 bg-sky-500 text-white px-6 py-2 text-[10px] font-black tracking-widest uppercase rounded-bl-2xl font-mono">POPULER</div>
                 <h3 className="text-lg font-bold text-sky-400 mb-4 tracking-widest uppercase">Enterprise Pro</h3>
                 <div className="flex items-baseline gap-1 mb-8">
                    <span className="text-4xl font-black text-white">IDR 149k</span>
                    <span className="text-slate-500 text-sm">/ bulan</span>
                 </div>
                 <div className="space-y-4 mb-10 text-sm text-slate-100">
                    <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-sky-400" /> Cabang Tanpa Batas</div>
                    <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-sky-400" /> SKU Tanpa Batas</div>
                    <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-sky-400" /> Dashboard Analitik Lanjut</div>
                    <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-sky-400" /> Alur Pengadaan & PO</div>
                 </div>
                 <Button className="w-full h-14 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white shadow-lg font-black">IMPLEMENTASI PRO</Button>
              </div>

              <div className="rounded-[40px] border border-white/5 bg-slate-900/20 p-10">
                 <h3 className="text-lg font-bold text-slate-500 mb-4 tracking-widest uppercase">Lisensi Khusus</h3>
                 <div className="flex items-baseline gap-1 mb-8">
                    <span className="text-4xl font-black text-white">Negosiasi</span>
                 </div>
                 <div className="space-y-4 mb-10 text-sm text-slate-400">
                    <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-indigo-500" /> Server Terdedikasi</div>
                    <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-indigo-500" /> Integrasi ERP Custom</div>
                    <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-indigo-500" /> Layanan Konsultasi On-Site</div>
                 </div>
                 <Button variant="outline" className="w-full h-14 rounded-2xl text-black border-white/10">Hubungi Representatif</Button>
              </div>
           </div>
        </section>

        {/* Final CTA Area */}
        <section className="max-w-6xl mx-auto px-6 py-24">
          <div className="relative rounded-[50px] bg-sky-600 p-16 md:p-24 text-center overflow-hidden shadow-2xl">
            <div className="relative z-10 space-y-8">
               <h2 className="text-5xl md:text-7xl font-black text-white leading-tight tracking-tighter">
                  Mulai Efisiensi <br /> Operasional Anda.
               </h2>
               <p className="text-sky-100 text-xl max-w-2xl mx-auto leading-relaxed font-medium">
                  Bergabunglah bersama ratusan entitas bisnis yang telah memodernisasi manajemen retail mereka bersama TokoKu.
               </p>
               
               <div className="pt-8 flex flex-wrap justify-center gap-6">
                  {isReady && currentUser ? (
                    <Button size="xl" className="h-20 px-12 text-xl rounded-[24px] bg-white text-sky-600 hover:bg-slate-100 font-black shadow-2xl transition-all" onClick={handleDashboardRedirect}>
                       AKSES DASBOR
                    </Button>
                  ) : (
                    <Button size="xl" className="h-20 px-12 text-xl rounded-[24px] bg-white text-sky-600 hover:bg-slate-100 font-black shadow-2xl transition-all" onClick={() => router.push('/auth/register')}>
                       DAFTAR SEKARANG
                    </Button>
                  )}
               </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/5 py-16 text-center bg-[#020617]">
         <div className="flex flex-col items-center gap-6">
            <div className="flex items-center gap-3">
               <Layers className="w-6 h-6 text-sky-500" />
               <span className="text-xl font-bold tracking-tighter text-white">TOKOKU ECOSYSTEM</span>
            </div>
            <div className="flex gap-8 text-[10px] font-bold tracking-widest text-slate-500 uppercase">
               <a href="#" className="hover:text-white transition-colors">Kebijakan Privasi</a>
               <a href="#" className="hover:text-white transition-colors">Syarat Ketentuan</a>
               <a href="#" className="hover:text-white transition-colors">Dokumentasi API</a>
            </div>
            <p className="text-slate-600 text-[10px] font-mono tracking-[0.3em] mt-4 uppercase">© 2026 TokoKu Digital Ecosystem. All rights reserved.</p>
         </div>
      </footer>

      <style jsx global>{`
        @keyframes gradient-x {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gradient-x {
          background-size: 200% 200%;
          animation: gradient-x 15s ease infinite;
        }
      `}</style>
    </div>
  );
}
