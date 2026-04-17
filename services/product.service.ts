import { prisma } from '@/lib/prisma';

export class ProductService {
  static async getAll(storeId?: number) {
    const products = await prisma.product.findMany({
      where: storeId ? { store_id: storeId } : {},
      include: { 
        category: true,
        stock_logs: {
          where: { type: 'adjustment' },
          orderBy: { created_at: 'desc' },
          take: 1
        }
      }
    });

    // Map log ke field last_opname_at secara virtual
    return products.map(p => ({
      ...p,
      last_opname_at: p.stock_logs.length > 0 ? p.stock_logs[0].created_at : null
    }));
  }

  static async getById(id: number) {
    return prisma.product.findUnique({
      where: { id },
      include: { category: true }
    });
  }

  static async create(data: any) {
    return prisma.product.create({
      data: {
        store_id: data.store_id,
        category_id: data.category_id,
        sku: data.sku,
        name: data.name,
        purchase_price: data.purchase_price,
        selling_price: data.selling_price,
        current_stock: data.current_stock || 0,
        min_stock_threshold: data.min_stock_threshold || 0,
      },
    });
  }

  static async update(id: number, data: any) {
    return prisma.product.update({
      where: { id },
      data: {
        category_id: data.category_id,
        sku: data.sku,
        name: data.name,
        purchase_price: data.purchase_price,
        selling_price: data.selling_price,
        current_stock: data.current_stock,
        min_stock_threshold: data.min_stock_threshold,
      },
    });
  }

  static async delete(id: number) {
    return prisma.product.delete({
      where: { id },
    });
  }
}
