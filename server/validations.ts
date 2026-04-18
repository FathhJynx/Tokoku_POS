import { z } from "zod";

export const productSchema = z.object({
  sku: z.string().min(3, "SKU minimal 3 karakter"),
  name: z.string().min(1, "Nama barang wajib diisi"),
  description: z.string().optional(),
  price: z.number().positive("Harga harus lebih dari 0"),
  stock: z.number().int().nonnegative("Stok tidak boleh negatif"),
  minStock: z.number().int().nonnegative("Batas minimum stok tidak boleh negatif").default(10),
});

export const transactionItemSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().positive(),
  priceAtTime: z.number().positive(),
});

export const transactionSchema = z.object({
  receiptNumber: z.string(),
  cashierId: z.string().uuid(),
  totalAmount: z.number().nonnegative(),
  items: z.array(transactionItemSchema).min(1, "Minimal 1 item per transaksi"),
});

export const auditLogSchema = z.object({
  userId: z.string().uuid(),
  action: z.string(),
  entity: z.string(),
  entityId: z.string(),
  oldData: z.any().optional(),
  newData: z.any().optional(),
  ipAddress: z.string().optional(),
});
