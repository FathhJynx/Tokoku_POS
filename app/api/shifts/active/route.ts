import { NextResponse } from 'next/server';
import { prisma } from '@/server/db/prisma';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'UserId is required' }, { status: 400 });
    }

    const activeShift = await prisma.shift.findFirst({
      where: {
        user_id: userId,
        status: 'open'
      },
      orderBy: { opening_time: 'desc' }
    });

    return NextResponse.json(activeShift);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch active shift' }, { status: 500 });
  }
}
