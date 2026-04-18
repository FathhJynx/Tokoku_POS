import { NextResponse } from 'next/server';
import { SaleService } from '@/server/services/sale.service';

export async function GET(req: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const params = await props.params;
    const sale = await SaleService.getById(parseInt(params.id));
    if (!sale) return NextResponse.json({ error: 'Sale not found' }, { status: 404 });
    return NextResponse.json(sale);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch sale' }, { status: 500 });
  }
}
