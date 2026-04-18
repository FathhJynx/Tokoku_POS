import { prisma } from '@/server/db/prisma';
import { AuditLogService } from './audit-log.service';

/**
 * Rumus Harga Jual Otomatis:
 * ─────────────────────────────────────────────────────
 * margin%       = ((hargaJual - HPP) / HPP) × 100
 * hargaJualBaru = HPP_baru × (1 + margin% / 100)
 * 
 * Aturan:
 * 1. Harga jual TIDAK berubah saat stok berkurang (penjualan)
 * 2. Harga jual OTOMATIS berubah saat HPP berubah (restock)
 * 3. Margin% dipertahankan dari rasio harga sebelumnya
 * 4. Default margin = 20% jika belum ada data sebelumnya
 * 5. Harga jual bisa di-override manual
 * 6. Harga jual tidak boleh di bawah HPP (safety net 10%)
 * ─────────────────────────────────────────────────────
 */

function calculateSellingPrice(oldHpp: number, oldSellingPrice: number, newHpp: number, manualSellingPrice?: number): number {
  // 1. Prioritas Utama: Jika user mengisi harga jual secara manual, gunakan itu
  if (manualSellingPrice && manualSellingPrice > 0) {
    return manualSellingPrice;
  }

  // 2. Jika tidak ada input manual, cek apakah HPP berubah
  // Jika HPP tetap sama, jangan ubah harga jual
  if (newHpp === oldHpp) {
    return oldSellingPrice;
  }

  // 3. Jika HPP berubah dan tidak ada input manual, hitung otomatis dengan margin% sebelumnya
  let marginPercent = 20; // Default 20% margin
  if (oldHpp > 0 && oldSellingPrice > oldHpp) {
    marginPercent = ((oldSellingPrice - oldHpp) / oldHpp) * 100;
  }

  // 4. Terapkan margin ke HPP baru
  let newSellingPrice = newHpp * (1 + marginPercent / 100);

  // 5. Pembulatan ke atas ke kelipatan Rp100 terdekat
  newSellingPrice = Math.ceil(newSellingPrice / 100) * 100;

  // 6. Safety: harga jual tidak boleh di bawah atau sama dengan HPP
  if (newSellingPrice <= newHpp) {
    newSellingPrice = Math.ceil((newHpp * 1.1) / 100) * 100;
  }

  return newSellingPrice;
}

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
      // 1. Get current product state
      const product = await tx.product.findUnique({
        where: { id: data.product_id },
        select: { store_id: true, current_stock: true, purchase_price: true, selling_price: true }
      });

      if (!product) throw new Error("Produk tidak ditemukan");

      const oldStock = Number(product.current_stock) || 0;
      const oldHpp = Number(product.purchase_price) || 0;
      const oldSellingPrice = Number(product.selling_price) || 0;
      const quantityChange = Number(data.quantity_change) || 0;
      const storeId = product.store_id;

      // 2. Create stock log entry
      await tx.$executeRawUnsafe(
        `INSERT INTO stocklog (product_id, user_id, type, quantity_change, purchase_price, reference_id, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW())`,
        data.product_id, data.user_id, data.type, quantityChange, 
        Number(data.purchase_price) || oldHpp, 
        data.reference_id || null
      );

      // 3. Build product update based on type
      const isRestock = data.type === 'restock';
      const isAdjustment = data.type === 'adjustment';

      if (isAdjustment) {
        // ── OPNAME/ADJUSTMENT: Hanya update stok, JANGAN sentuh harga ──
        await tx.product.update({
          where: { id: data.product_id },
          data: { current_stock: { increment: quantityChange } }
        });

        await AuditLogService.log(
          data.user_id, storeId, 'Stock Opname', 'Product',
          { stock: oldStock },
          { stock: oldStock + quantityChange, selisih: quantityChange }
        );

        return { success: true, hpp: oldHpp, selling_price: oldSellingPrice };
      }

      // ── RESTOCK: Update stok + hitung ulang harga jika HPP berubah ──
      let newHpp = Number(data.purchase_price);
      if (isNaN(newHpp) || newHpp === 0) {
        newHpp = oldHpp; // Keep old HPP if not provided
      }

      const newSellingPrice = calculateSellingPrice(
        oldHpp,
        oldSellingPrice,
        newHpp,
        data.selling_price ? Number(data.selling_price) : undefined
      );

      await tx.product.update({
        where: { id: data.product_id },
        data: {
          current_stock: { increment: quantityChange },
          purchase_price: newHpp,
          selling_price: newSellingPrice
        }
      });

      // Calculate margin for audit
      const marginPercent = newHpp > 0 ? (((newSellingPrice - newHpp) / newHpp) * 100).toFixed(1) : '0';

      await AuditLogService.log(
        data.user_id, storeId, 'Restock Produk', 'Product',
        { stock: oldStock, purchase_price: oldHpp, selling_price: oldSellingPrice },
        { stock: oldStock + quantityChange, purchase_price: newHpp, selling_price: newSellingPrice, margin: `${marginPercent}%` }
      );

      return { success: true, hpp: newHpp, selling_price: newSellingPrice };
    });
  }
}

