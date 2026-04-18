import { NextResponse } from 'next/server';
import { SaleService } from '@/server/services/sale.service';

export async function GET() {
  try {
    const sales = await SaleService.getAll();
    return NextResponse.json(sales);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch sales' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const data = await req.json();
    
    // LOGGING UNTUK DIAGNOSA (Cek di terminal npm run dev)
    console.log(">>> PENERIMAAN TRANSAKSI BARU <<<");
    console.log("Store ID:", data.store_id);
    console.log("Shift ID:", data.shift_id);
    console.log("User ID:", data.user_id);
    console.log("Items Count:", data.items?.length);
    
    // Pastikan store_id adalah angka yang valid
    const storeId = typeof data.store_id === 'string' ? parseInt(data.store_id) : data.store_id;

    const result = await SaleService.createTransaction({
      ...data,
      store_id: isNaN(storeId) ? undefined : storeId
    });
    
    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error("!!! PROSES TRANSAKSI GAGAL !!!");
    console.error("Detail Error:", error.message);
    return NextResponse.json({ error: error.message || 'Failed to create sale transaction' }, { status: 500 });
  }
}
