import { NextResponse } from 'next/server';
import { prisma } from '@/server/db/prisma';

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { amount, description } = await req.json();

    if (!amount || !description) {
      return NextResponse.json({ error: 'Amount and description required' }, { status: 400 });
    }

    const expense = await prisma.shiftCashLog.create({
      data: {
        shift_id: parseInt(id),
        amount: parseFloat(amount),
        type: 'out',
        description: description,
      },
    });

    return NextResponse.json(expense);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
