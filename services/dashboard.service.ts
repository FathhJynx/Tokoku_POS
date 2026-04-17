import { prisma } from '@/lib/prisma';
import { startOfDay, endOfDay, subDays, format } from 'date-fns';

export class DashboardService {
  static async getStats(storeId?: number) {
    const now = new Date();
    const start = startOfDay(now);
    const end = endOfDay(now);

    const storeWhere = storeId ? { store_id: storeId } : {};

    // 1. Penjualan Hari Ini
    const salesToday = await prisma.sale.aggregate({
      where: {
        ...storeWhere,
        created_at: {
          gte: start,
          lte: end,
        },
      },
      _sum: {
        total_amount: true,
      },
    });

    // 2. Transaksi Shift Aktif
    const openShifts = await prisma.shift.findMany({
      where: { 
        ...storeWhere,
        status: 'open' 
      },
      select: { id: true },
    });
    const openShiftIds = openShifts.map((s) => s.id);

    const activeTransactionsCount = await prisma.sale.count({
      where: {
        shift_id: { in: openShiftIds },
      },
    });

    // 3. Item Kritis & Pulse Board
    const products = await prisma.product.findMany({
      where: storeWhere,
      include: { category: true, store: true },
      orderBy: { current_stock: 'asc' },
    });

    const pulseBoardProducts = products.map((p) => {
      let level: 'aman' | 'menipis' | 'kritis' = 'aman';
      if (p.current_stock <= p.min_stock_threshold) {
        level = 'kritis';
      } else if (p.current_stock <= p.min_stock_threshold * 1.5) {
        level = 'menipis';
      }

      return {
        id: p.id,
        name: p.name,
        sku: p.sku,
        currentStock: p.current_stock,
        minimumStock: p.min_stock_threshold,
        level,
        category: p.category?.name || 'Tanpa Kategori',
        branch: p.store.name,
        lastUpdated: 'Baru saja',
      };
    });

    const criticalItemsCount = products.filter((p) => p.current_stock <= p.min_stock_threshold).length;

    // 4. Sales History (Last 7 Days)
    const salesHistory = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(now, i);
      const dayStart = startOfDay(date);
      const dayEnd = endOfDay(date);

      const dayTotal = await prisma.sale.aggregate({
        where: {
          ...storeWhere,
          created_at: {
            gte: dayStart,
            lte: dayEnd,
          },
        },
        _sum: {
          total_amount: true,
        },
      });

      salesHistory.push({
        date: format(date, 'dd/MM'),
        amount: Number(dayTotal._sum.total_amount || 0),
      });
    }

    return {
      salesToday: Number(salesToday._sum.total_amount || 0),
      activeTransactionsCount,
      criticalItemsCount,
      pulseBoardProducts: pulseBoardProducts.slice(0, 5),
      salesHistory,
    };
  }
}
