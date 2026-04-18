import { NextResponse } from 'next/server';
import { PurchaseOrderService } from '@/server/services/purchase-order.service';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const storeIdStr = searchParams.get('storeId');
    if (!storeIdStr) return NextResponse.json({ error: 'storeId required' }, { status: 400 });

    const pos = await PurchaseOrderService.getAll(parseInt(storeIdStr));
    return NextResponse.json(pos);
  } catch (error: any) {
    console.error('[PO_GET_ERROR]', error);
    return NextResponse.json({ error: error.message || 'Failed to fetch purchase orders' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const po = await PurchaseOrderService.create(data);
    return NextResponse.json(po, { status: 201 });
  } catch (error: any) {
    console.error('[PO_POST_ERROR]', error);
    return NextResponse.json({ error: error.message || 'Failed to create purchase order' }, { status: 500 });
  }
}
