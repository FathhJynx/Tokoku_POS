import { prisma } from '@/server/db/prisma';
import { AuditLogService } from './audit-log.service';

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
    const product = await prisma.product.create({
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

    if (data.user_id) {
      await AuditLogService.log(
        data.user_id,
        product.store_id,
        'Tambah Produk',
        'Product',
        null,
        { id: product.id, name: data.name, sku: data.sku, purchase_price: data.purchase_price, selling_price: data.selling_price }
      );
    }

    return product;
  }

  static async update(id: number, data: any) {
    // Capture old values for audit
    const oldProduct = await prisma.product.findUnique({ where: { id }, select: { store_id: true, name: true, sku: true, purchase_price: true, selling_price: true, current_stock: true } });
    if (!oldProduct) throw new Error("Product not found");

    const product = await prisma.product.update({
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

    if (data.user_id) {
      await AuditLogService.log(
        data.user_id,
        oldProduct.store_id,
        'Update Produk',
        'Product',
        oldProduct,
        { name: data.name, sku: data.sku, purchase_price: data.purchase_price, selling_price: data.selling_price, current_stock: data.current_stock }
      );
    }

    return product;
  }

  static async delete(id: number, userId?: string) {
    // Capture old values for audit
    const oldProduct = await prisma.product.findUnique({ where: { id }, select: { store_id: true, name: true, sku: true } });
    if (!oldProduct) throw new Error("Product not found");

    const result = await prisma.product.delete({
      where: { id },
    });

    if (userId) {
      await AuditLogService.log(
        userId,
        oldProduct.store_id,
        'Hapus Produk',
        'Product',
        oldProduct,
        null
      );
    }

    return result;
  }
}

