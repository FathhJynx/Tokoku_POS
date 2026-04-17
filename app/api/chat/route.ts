import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const { messages, storeId, userName, userRole } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'Format pesan tidak valid' }, { status: 400 });
    }

    // Ambil Data Konteks Real-Time dari Database (Context Injection RAG)
    let contextPrompt = `Kamu adalah 'TokoKu AI', asisten cerdas untuk aplikasi Point of Sale (POS) dan manajemen retail. 
Gunakan nada bahasa Indonesia yang profesional, ringkas, informatif, dan membantu. Jika ditanya tentang nama pembuatmu, kamu dibuat oleh platform TokoKu.
Berikut adalah informasi pengguna saat ini yang sedang berinteraksi denganmu:
- Nama User: ${userName || 'Pengguna'}
- Peran: ${userRole || 'Tidak diketahui'}
`;

    if (storeId) {
      // Jika di dalam toko, berikan data spesifik toko
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const [
        store, 
        salesToday, 
        criticalProducts, 
        totalProducts, 
        activeShifts, 
        productCatalog,
        categories,
        suppliers,
        recentSales,
        paymentStats
      ] = await Promise.all([
        prisma.store.findUnique({ where: { id: Number(storeId) } }),
        prisma.sale.aggregate({
          where: { store_id: Number(storeId), created_at: { gte: today } } as any,
          _sum: { total_amount: true },
          _count: { _all: true }
        }),
        prisma.product.findMany({
          where: { store_id: Number(storeId), current_stock: { lte: prisma.product.fields.min_stock_threshold } },
          select: { name: true, current_stock: true, min_stock_threshold: true }
        }),
        prisma.product.count({ where: { store_id: Number(storeId) } }),
        prisma.shift.count({ where: { store_id: Number(storeId), status: 'open' } }),
        prisma.product.findMany({
          where: { store_id: Number(storeId) },
          select: { name: true, selling_price: true, current_stock: true, category: { select: { name: true } } },
          take: 500
        }),
        prisma.category.findMany({ where: { store_id: Number(storeId) }, select: { name: true } }),
        prisma.supplier.count(),
        prisma.sale.findMany({
          where: { store_id: Number(storeId) } as any,
          orderBy: { created_at: 'desc' },
          take: 5,
          select: { total_amount: true, payment_method: true, created_at: true }
        }),
        prisma.sale.groupBy({
          by: ['payment_method'],
          where: { store_id: Number(storeId), created_at: { gte: today } } as any,
          _count: { _all: true },
          _sum: { total_amount: true }
        })
      ]);

      const salesSum = (salesToday?._sum?.total_amount ? Number(salesToday._sum.total_amount).toLocaleString('id-ID') : '0');
      const salesCount = salesToday?._count?._all || 0;
      
      const criticalString = criticalProducts.length > 0 
        ? criticalProducts.map(p => `- ${p.name} (Sisa: ${p.current_stock})`).join('\n')
        : 'Semua stok aman.';

      const catalogString = productCatalog.length > 0
        ? productCatalog.map(p => `- ${p.name} [${p.category?.name || 'Umum'}]: Rp${Number(p.selling_price).toLocaleString('id-ID')} (Stok: ${p.current_stock})`).join('\n')
        : 'Katalog kosong.';

      const recentString = recentSales.length > 0
        ? recentSales.map(s => `- Rp${Number(s.total_amount).toLocaleString('id-ID')} lewat ${s.payment_method}`).join('\n')
        : 'Belum ada transaksi.';

      const paymentString = paymentStats.length > 0
        ? paymentStats.map((p: any) => `- ${p.payment_method}: ${p._count?._all || 0} Transaksi (Total Rp${Number(p._sum?.total_amount || 0).toLocaleString('id-ID')})`).join('\n')
        : 'Data pembayaran belum tersedia.';

      contextPrompt += `
[PROFIL SISTEM POS LOKAL: TokoKu v1.0]
- Platform: TokoKu Point of Sale.
- Modul Aktif: Kasir (Transaksi Realtime), Inventaris (Stock Opname & Adjustments), Dashboard Manager (Analisis Bisnis), Manajemen Pengadaan (Purchase Orders), dan Audit Trails.
- Identitas Cabang saat ini: ${store?.name || 'TokoKu'}
- Informasi Umum: Pangkalan data memuat ${totalProducts} SKU unik, ${categories.length} kategori, dan koneksi ke ${suppliers} supplier.
- Shift Kasir Aktif Saat Ini: Terdapat ${activeShifts} shift yang sedang berjalan.

[PERFORMA BISNIS HARI INI]
- Total Pendapatan Bruto: Rp${salesSum}
- Total Volume Transaksi: ${salesCount} struk diterbitkan.
- Tren Pembayaran (Metode):
${paymentString}

[AKTIVITAS TRANSAKSI TERAKHIR (LOG)]
${recentString}

[STATUS INVENTARIS KRITIS (Peringatan Stok Rendah)]
${criticalString}

[DATABASE PRODUK AKTIF (Katalog Tunggal & Mutlak)]
${catalogString}

INSTRUKSI SISTEM POS UNTUK AI (WAJIB DIIKUTI):
1. **DILARANG KERAS MENGGUNAKAN MARKDOWN**: Jangan gunakan format styling seperti simbol bintang (**), pagar (#), atau bullet (* / -) dalam respons kamu. Harus teks paragraf bersih.
2. **BATASAN DATA**: Jadikan [DATABASE PRODUK AKTIF] di atas sebagai sumber kebenaran satu-satunya. BACA BAIK-BAIK SELURUH ISI DATABASE TERSEBUT, JANGAN LEWATKAN SATUPUN PRODUK YANG ADA DI LIST TERSEBUT.
3. **ANTI HALUSINASI**: 
   - Jika ditanya produk yang ada di list, sebutkan harga dan stok sesuai yang ada di atas.
   - Jika ditanya tentang detail operasional POS, jelaskan bahwa ini adalah sistem POS Lokal berbasis website modern dengan manajemen stok terpusat.
   - Jangan pernah menyarankan harga estimasi, perhitungan harga per kilo jika data aslinya tidak menunjukkan harga per kilo.
4. **PERAN KAMU**: Sebagai staf pendamping unit toko ini, bukan AI generik internet. Sampaikan informasi langsung dengan gaya natural tanpa pembatas atau format.`;
    } else {
      contextPrompt += `\nINSTRUKSI PENTING: User login sebagai Dashboard Pusat. Berikan gambaran secara umum dan fungsional dari aplikasi POS tanpa menggunakan format styling atau Markdown dalam respons.`;
    }

    // Susun payload untuk OpenRouter
    const openRouterMessages = [
      { role: "system", content: contextPrompt },
      ...messages
    ];

    const apiKey = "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";

    // Panggil OpenRouter API dengan skema Fallback (Routing) agar tahan banting terhadap limit
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000", 
        "X-Title": "TokoKu POS AI", 
      },
      body: JSON.stringify({
        model: "openrouter/free",
        messages: openRouterMessages,
        temperature: 0.1, // Perkecil suhu agar AI tidak kreatif (lebih kaku ke data)
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("OpenRouter Error:", errorData);
      
      if (response.status === 429) {
         return NextResponse.json({ 
           reply: "⚠️ API Kasir AI Sedang Limit: Anda telah mencapai batas maksimal permintaan gratis per hari dari OpenRouter. Silakan tambahkan saldo kredit atau ganti API Key Anda di sistem." 
         }, { status: 200 }); // Return 200 so it displays as an assistant message
      }
      
      throw new Error(`OpenRouter API Error: ${response.status}`);
    }

    const data = await response.json();
    const reply = data.choices[0].message.content;

    return NextResponse.json({ reply }, { status: 200 });

  } catch (error: any) {
    console.error("AI Chatbot Error:", error);
    return NextResponse.json({ error: 'Gagal terhubung ke layanan AI.' }, { status: 500 });
  }
}
