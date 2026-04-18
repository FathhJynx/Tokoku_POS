import { prisma } from '@/server/db/prisma';
import { startOfDay, endOfDay, subDays, format, startOfMonth, endOfMonth, eachDayOfInterval, startOfYear, eachMonthOfInterval, endOfYear } from 'date-fns';

export class DashboardService {
  static async getStats(storeId?: number, period: 'day' | 'month' | 'year' = 'month') {
    const now = new Date();
    const storeWhere = storeId ? { store_id: storeId } : {};

    // 1. Basic Stats (Today)
    const start = startOfDay(now);
    const end = endOfDay(now);
    const salesToday = await prisma.sale.aggregate({
      where: { ...storeWhere, created_at: { gte: start, lte: end } },
      _sum: { total_amount: true },
    });

    // 2. Active Transactions
    const openShifts = await prisma.shift.findMany({
      where: { ...storeWhere, status: 'open' },
      select: { id: true },
    });
    const activeTransactionsCount = await prisma.sale.count({
      where: { shift_id: { in: openShifts.map(s => s.id) } },
    });

    // 3. Products Info
    const products = await prisma.product.findMany({
      where: storeWhere,
      include: { category: true, store: true },
      orderBy: { current_stock: 'asc' },
    });
    const pulseBoardProducts = products.slice(0, 5).map(p => ({
      id: p.id,
      name: p.name,
      sku: p.sku,
      currentStock: p.current_stock,
      minimumStock: p.min_stock_threshold,
      level: p.current_stock <= p.min_stock_threshold ? 'kritis' : (p.current_stock <= p.min_stock_threshold * 1.5 ? 'menipis' : 'aman'),
      category: p.category?.name || 'Tanpa Kategori',
    }));
    const criticalItemsCount = products.filter(p => p.current_stock <= p.min_stock_threshold).length;

    // 4. Finance Tracker (Summary)
    // Income: Sales
    const totalIncome = await prisma.sale.aggregate({
      where: storeWhere,
      _sum: { total_amount: true }
    });

    // Expenses: Cash Logs (out) + POs (cost) + StockLogs (restock * purchase_price)
    const cashOut = await prisma.shiftCashLog.aggregate({
      where: { shift: { ...storeWhere }, type: 'out' },
      _sum: { amount: true }
    });
    const poCost = await prisma.purchaseOrder.aggregate({
      where: { ...storeWhere, status: { in: ['closed', 'partial'] } },
      _sum: { total_cost: true }
    });
    const restockLogs = await prisma.stockLog.findMany({
      where: { product: { ...storeWhere }, type: 'restock' },
      select: { quantity_change: true, purchase_price: true }
    });
    const restockCost = restockLogs.reduce((acc, log) => acc + (Math.abs(log.quantity_change) * Number(log.purchase_price)), 0);

    const totalExpense = Number(cashOut._sum.amount || 0) + Number(poCost._sum.total_cost || 0) + restockCost;

    // 5. Chart Data based on Period
    const chartData = await this.getFinanceChartData(storeId, period);

    return {
      salesToday: Number(salesToday._sum.total_amount || 0),
      activeTransactionsCount,
      criticalItemsCount,
      pulseBoardProducts,
      totalIncome: Number(totalIncome._sum.total_amount || 0),
      totalExpense,
      chartData,
      salesHistory: chartData.slice(-7).map(d => ({ date: d.label, amount: d.income })) // For backward compatibility
    };
  }

  private static async getFinanceChartData(storeId: number | undefined, period: 'day' | 'month' | 'year') {
    const now = new Date();
    let intervals: { start: Date; end: Date; label: string }[] = [];

    if (period === 'day') {
      // Last 24 hours or last 7 days? User said "filter day month year". 
      // Usually "day" filter in charts means daily for last 7/14 days.
      for (let i = 6; i >= 0; i--) {
        const d = subDays(now, i);
        intervals.push({ start: startOfDay(d), end: endOfDay(d), label: format(d, 'dd/MM') });
      }
    } else if (period === 'month') {
      // Current month daily
      const monthStart = startOfMonth(now);
      const monthEnd = endOfMonth(now);
      const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
      intervals = days.map(d => ({ start: startOfDay(d), end: endOfDay(d), label: format(d, 'dd') }));
    } else {
      // Current year monthly
      const yearStart = startOfYear(now);
      const yearEnd = endOfYear(now);
      const months = eachMonthOfInterval({ start: yearStart, end: yearEnd });
      intervals = months.map(m => ({ start: startOfMonth(m), end: endOfMonth(m), label: format(m, 'MMM') }));
    }

    const storeWhere = storeId ? { store_id: storeId } : {};

    const results = await Promise.all(intervals.map(async (interval) => {
      // Income
      const inc = await prisma.sale.aggregate({
        where: { ...storeWhere, created_at: { gte: interval.start, lte: interval.end } },
        _sum: { total_amount: true }
      });

      // Expense
      const cOut = await prisma.shiftCashLog.aggregate({
        where: { shift: { ...storeWhere }, type: 'out', created_at: { gte: interval.start, lte: interval.end } },
        _sum: { amount: true }
      });
      const pCost = await prisma.purchaseOrder.aggregate({
        where: { ...storeWhere, status: { in: ['closed', 'partial'] }, created_at: { gte: interval.start, lte: interval.end } },
        _sum: { total_cost: true }
      });
      const rLogs = await prisma.stockLog.findMany({
        where: { product: { ...storeWhere }, type: 'restock', created_at: { gte: interval.start, lte: interval.end } },
        select: { quantity_change: true, purchase_price: true }
      });
      const rCost = rLogs.reduce((acc, log) => acc + (Math.abs(log.quantity_change) * Number(log.purchase_price)), 0);

      const totalExp = Number(cOut._sum.amount || 0) + Number(pCost._sum.total_cost || 0) + rCost;

      return {
        label: interval.label,
        income: Number(inc._sum.total_amount || 0),
        expense: totalExp
      };
    }));

    return results;
  }
}

