import { NextResponse } from 'next/server';
import { DashboardService } from '@/server/services/dashboard.service';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const storeIdStr = searchParams.get('storeId');
    const storeId = storeIdStr ? parseInt(storeIdStr) : undefined;

    const period = (searchParams.get('period') as 'day' | 'month' | 'year') || 'month';
    const stats = await DashboardService.getStats(storeId, period);
    return NextResponse.json(stats);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch dashboard stats' }, { status: 500 });
  }
}
