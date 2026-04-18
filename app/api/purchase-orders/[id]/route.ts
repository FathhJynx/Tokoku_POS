import { NextResponse } from 'next/server';
import { PurchaseOrderService } from '@/server/services/purchase-order.service';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { searchParams } = new URL(req.url);
    const storeIdStr = searchParams.get('storeId');
    if (!storeIdStr) return NextResponse.json({ error: 'storeId required' }, { status: 400 });

    const { id } = await params;
    const po = await PurchaseOrderService.getById(parseInt(id), parseInt(storeIdStr));
    if (!po) return NextResponse.json({ error: 'Purchase Order not found' }, { status: 404 });
    return NextResponse.json(po);
  } catch (error: any) {
    console.error('[PO_GET_ERROR]', error);
    return NextResponse.json({ error: error.message || 'Failed to fetch purchase order' }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const data = await req.json();
    if (!data.store_id) return NextResponse.json({ error: 'store_id required' }, { status: 400 });

    const result = await PurchaseOrderService.updateStatus(parseInt(id), parseInt(data.store_id), data);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('[PO_PUT_ERROR]', error);
    return NextResponse.json({ error: error.message || 'Failed to update purchase order' }, { status: 500 });
  }
}
