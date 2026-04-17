import { prisma } from '@/lib/prisma';

export class StockLogService {
  static async getAll() {
    return prisma.stockLog.findMany({
      include: {
        product: { select: { name: true, sku: true } },
        user: { select: { username: true } },
      },
      orderBy: { created_at: 'desc' }
    });
  }

  static async create(data: any) {
    return prisma.$transaction(async (tx) => {
      // Create stock log
      const log = await tx.stockLog.create({
        data: {
          product_id: data.product_id,
          user_id: data.user_id,
          type: data.type, // 'adjustment', 'return', etc.
          quantity_change: data.quantity_change,
          reference_id: data.reference_id,
        }
      });

      // Update actual product stock
      await tx.product.update({
        where: { id: data.product_id },
        data: {
          current_stock: { increment: data.quantity_change }
        }
      });

      return log;
    });
  }
}
