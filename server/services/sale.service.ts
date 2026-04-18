import { prisma } from '@/server/db/prisma';
import { AuditLogService } from './audit-log.service';

export class SaleService {
  static async getAll() {
    return prisma.sale.findMany({
      include: {
        user: { select: { username: true } },
        sale_items: {
          include: { product: { select: { name: true, sku: true } } }
        }
      },
      orderBy: { created_at: 'desc' }
    });
  }

  static async getById(id: number) {
    return prisma.sale.findUnique({
      where: { id },
      include: {
        user: { select: { username: true } },
        sale_items: {
          include: { product: { select: { name: true, sku: true } } }
        }
      }
    });
  }

  static async createTransaction(data: any) {
    if (!data.shift_id || !data.user_id || !data.payment_method || !data.items || data.items.length === 0) {
      throw new Error('Missing required fields or items');
    }

    return prisma.$transaction(async (tx) => {
      // Fallback: Jika store_id tidak ada, ambil dari shift
      let effectiveStoreId = data.store_id;
      if (!effectiveStoreId || isNaN(effectiveStoreId)) {
        const shift = await tx.shift.findUnique({
          where: { id: data.shift_id },
          select: { store_id: true }
        });
        if (shift) effectiveStoreId = shift.store_id;
      }

      if (!effectiveStoreId) throw new Error("ID Toko tidak ditemukan. Pastikan shift valid.");

      // Create Sale record
      const sale = await tx.sale.create({
        data: {
          store: { connect: { id: effectiveStoreId } },
          shift: { connect: { id: data.shift_id } },
          user: { connect: { id: data.user_id } },
          total_amount: data.total_amount,
          payment_method: data.payment_method,
          sale_items: {
            create: data.items.map((item: any) => ({
              product_id: item.product_id,
              quantity: item.quantity,
              unit_price: item.unit_price,
              subtotal: (item.quantity * item.unit_price),
            }))
          }
        },
        include: { sale_items: true }
      });

      // Update product stocks and write stock log
      for (const item of data.items) {
        await tx.product.update({
          where: { id: item.product_id },
          data: {
            current_stock: { decrement: item.quantity }
          }
        });

        await tx.stockLog.create({
          data: {
            product_id: item.product_id,
            user_id: data.user_id,
            type: 'sale',
            quantity_change: -item.quantity,
            reference_id: sale.id.toString(),
          }
        });
      }

      // Audit Log: Record the sale
      await AuditLogService.log(
        data.user_id,
        effectiveStoreId,
        'Transaksi Penjualan',
        'Sale',
        null,
        {
          sale_id: sale.id,
          total: data.total_amount,
          payment: data.payment_method,
          items_count: data.items.length,
          items: data.items.map((i: any) => ({ product_id: i.product_id, qty: i.quantity, price: i.unit_price }))
        }
      );

      return sale;
    });
  }
}

