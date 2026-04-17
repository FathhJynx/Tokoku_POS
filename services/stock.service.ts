import { prisma } from '@/lib/prisma';

export class StockService {
  static async getLogs(storeId?: number) {
    return prisma.stockLog.findMany({
      where: storeId ? { 
        product: { store_id: storeId } 
      } : {},
      include: {
        product: { select: { name: true, sku: true } },
        user: { select: { username: true } }
      },
      orderBy: { created_at: 'desc' },
      take: 50
    });
  }

  static async adjustStock(data: {
    productId: number;
    userId: string;
    newQuantity: number;
    reason: string;
    type: 'adjustment' | 'restock' | 'return';
  }) {
    return prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({
        where: { id: data.productId }
      });

      if (!product) throw new Error("Produk tidak ditemukan");

      const diff = data.newQuantity - product.current_stock;

      // 1. Update Product Stock
      const updatedProduct = await tx.product.update({
        where: { id: data.productId },
        data: { current_stock: data.newQuantity }
      });

      // 2. Create Stock Log
      await tx.stockLog.create({
        data: {
          product_id: data.productId,
          user_id: data.userId,
          type: data.type,
          quantity_change: diff,
          reference_id: data.reason,
        }
      });

      return updatedProduct;
    });
  }
}
