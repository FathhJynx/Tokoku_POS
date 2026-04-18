import { NextResponse } from 'next/server';
import { prisma } from '@/server/db/prisma';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    const activeShift = await prisma.shift.findFirst({
      where: {
        user_id: userId,
        status: 'open',
      },
      include: {
        sales: {
          where: {
            payment_method: 'cash',
          },
          select: {
            total_amount: true,
          },
        },
        cash_logs: {
          select: {
            amount: true,
            type: true,
          },
        },
      },
    });

    if (!activeShift) {
      return NextResponse.json(null);
    }

    const totalCashSales = activeShift.sales.reduce((sum, sale) => sum + Number(sale.total_amount), 0);
    
    let totalIn = 0;
    let totalOut = 0;
    
    activeShift.cash_logs.forEach(log => {
      if (log.type === 'in') totalIn += Number(log.amount);
      else if (log.type === 'out') totalOut += Number(log.amount);
    });

    const currentBalance = Number(activeShift.opening_balance) + totalCashSales + totalIn - totalOut;

    return NextResponse.json({
      opening_balance: activeShift.opening_balance,
      total_cash_sales: totalCashSales,
      total_cash_in: totalIn,
      total_cash_out: totalOut,
      current_balance: currentBalance,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
