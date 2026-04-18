import { NextResponse } from 'next/server';
import { prisma } from '@/server/db/prisma';

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { amount, description, type } = await req.json();

    if (!amount || !description || !type) {
      return NextResponse.json({ error: 'Amount, description, and type required' }, { status: 400 });
    }

    const log = await prisma.shiftCashLog.create({
      data: {
        shift_id: parseInt(id),
        amount: parseFloat(amount),
        description: description,
        type: type, // 'in' or 'out'
      },
    });

    return NextResponse.json(log);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
