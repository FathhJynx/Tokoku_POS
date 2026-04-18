import { NextResponse } from 'next/server';
import { SupplierService } from '@/server/services/supplier.service';

export async function GET(req: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const { searchParams } = new URL(req.url);
    const storeIdStr = searchParams.get('storeId');
    if (!storeIdStr) return NextResponse.json({ error: 'storeId required' }, { status: 400 });

    const params = await props.params;
    const supplier = await SupplierService.getById(parseInt(params.id), parseInt(storeIdStr));
    if (!supplier) return NextResponse.json({ error: 'Supplier not found' }, { status: 404 });
    return NextResponse.json(supplier);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch supplier' }, { status: 500 });
  }
}

export async function PUT(req: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const params = await props.params;
    const data = await req.json();
    if (!data.store_id) return NextResponse.json({ error: 'store_id required' }, { status: 400 });

    const supplier = await SupplierService.update(parseInt(params.id), parseInt(data.store_id), data);
    return NextResponse.json(supplier);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update supplier' }, { status: 500 });
  }
}

export async function DELETE(req: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const { searchParams } = new URL(req.url);
    const storeIdStr = searchParams.get('storeId');
    if (!storeIdStr) return NextResponse.json({ error: 'storeId required' }, { status: 400 });

    const params = await props.params;
    await SupplierService.delete(parseInt(params.id), parseInt(storeIdStr));
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to delete supplier' }, { status: 500 });
  }
}
