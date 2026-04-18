import { NextResponse } from 'next/server';
import { StockLogService } from '@/server/services/stock-log.service';

export async function GET() {
  try {
    const logs = await StockLogService.getAll();
    return NextResponse.json(logs);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch stock logs' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const result = await StockLogService.create(data);
    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error('[API_STOCK_LOGS_POST_ERROR]', error);
    return NextResponse.json({ error: error.message || 'Failed to create stock log' }, { status: 500 });
  }
}
