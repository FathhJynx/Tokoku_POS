import { NextResponse } from 'next/server';
import { PurchaseOrderService } from '@/services/purchase-order.service';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const po = await PurchaseOrderService.getById(parseInt(id));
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
    const result = await PurchaseOrderService.updateStatus(parseInt(id), data);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('[PO_PUT_ERROR]', error);
    return NextResponse.json({ error: error.message || 'Failed to update purchase order' }, { status: 500 });
  }
}
