import { NextResponse } from 'next/server';
import { SupplierService } from '@/server/services/supplier.service';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const storeIdStr = searchParams.get('storeId');
    if (!storeIdStr) return NextResponse.json({ error: 'storeId required' }, { status: 400 });
    
    const suppliers = await SupplierService.getAll(parseInt(storeIdStr));
    return NextResponse.json(suppliers);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch suppliers' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const supplier = await SupplierService.create(data);
    return NextResponse.json(supplier, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to create supplier' }, { status: 500 });
  }
}
