import { NextResponse } from 'next/server';
import { StockService } from '@/server/services/stock.service';

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const result = await StockService.adjustStock({
      productId: parseInt(data.productId),
      userId: data.userId,
      newQuantity: parseInt(data.newQuantity),
      reason: data.reason,
      type: data.type || 'adjustment'
    });
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const storeId = searchParams.get('storeId');
    const logs = await StockService.getLogs(storeId ? parseInt(storeId) : undefined);
    return NextResponse.json(logs);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
