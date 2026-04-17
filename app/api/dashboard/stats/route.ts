import { NextResponse } from 'next/server';
import { DashboardService } from '@/services/dashboard.service';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const storeIdStr = searchParams.get('storeId');
    const storeId = storeIdStr ? parseInt(storeIdStr) : undefined;

    const stats = await DashboardService.getStats(storeId);
    return NextResponse.json(stats);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch dashboard stats' }, { status: 500 });
  }
}
