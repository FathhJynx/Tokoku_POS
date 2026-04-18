import { prisma } from '@/server/db/prisma';
import { AuditLogService } from './audit-log.service';

export class PurchaseOrderService {
  static async getAll(storeId: number) {
    try {
      const pos = await prisma.$queryRawUnsafe(`
        SELECT po.*, s.name as supplier_name 
        FROM purchaseorder po
        LEFT JOIN supplier s ON po.supplier_id = s.id
        WHERE po.store_id = ?
        ORDER BY po.created_at DESC
      `, storeId) as any[];

      const results = [];
      for (const po of pos) {
        const items = await prisma.$queryRawUnsafe(`
          SELECT pi.*, p.name as product_name
          FROM poitem pi
          LEFT JOIN product p ON pi.product_id = p.id
          WHERE pi.po_id = ?
        `, po.id) as any[];
        
        results.push({
          ...po,
          supplier: { name: po.supplier_name },
          po_items: items.map(i => ({
            ...i,
            product: { name: i.product_name }
          }))
        });
      }
      return results;
    } catch (e) {
      console.error('[SERVICE_PO_GETALL_RAW_ERROR]', e);
      return [];
    }
  }

  static async getById(id: number, storeId: number) {
    try {
      const poRes = await prisma.$queryRawUnsafe(`SELECT * FROM purchaseorder WHERE id = ? AND store_id = ?`, id, storeId) as any[];
      if (!poRes || poRes.length === 0) return null;
      const po = poRes[0];

      const items = await prisma.$queryRawUnsafe(`
        SELECT pi.*, p.name as product_name
        FROM poitem pi
        LEFT JOIN product p ON pi.product_id = p.id
        WHERE pi.po_id = ?
      `, id) as any[];

      return {
        ...po,
        po_items: items.map(i => ({
          ...i,
          product: { name: i.product_name }
        }))
      };
    } catch (e) {
      console.error('[SERVICE_PO_GETBYID_RAW_ERROR]', e);
      return null;
    }
  }

  static async create(data: any) {
    return prisma.$transaction(async (tx) => {
      try {
        const total_cost = data.items.reduce((acc: number, item: any) => acc + (item.quantity * item.unit_cost), 0);
        
        await tx.$executeRawUnsafe(
          `INSERT INTO purchaseorder (store_id, supplier_id, total_cost, status, created_at) VALUES (?, ?, ?, ?, NOW())`,
          parseInt(data.store_id), parseInt(data.supplier_id), total_cost, 'open'
        );

        const res = await tx.$queryRawUnsafe('SELECT LAST_INSERT_ID() as id') as any[];
        const poId = Number(res[0].id);

        for (const item of data.items) {
          await tx.$executeRawUnsafe(
            `INSERT INTO poitem (po_id, product_id, quantity, unit_cost, received_quantity) VALUES (?, ?, ?, ?, ?)`,
            poId, item.product_id, item.quantity, item.unit_cost, 0
          );
        }

        return { id: poId, status: 'open', total_cost };
      } catch (error: any) {
        console.error('[SERVICE_PO_CREATE_RAW_ERROR]', error);
        throw error;
      }
    });
  }

  static async updateStatus(id: number, storeId: number, data: any) {
    return prisma.$transaction(async (tx) => {
      try {
        console.log('[DEBUG_UPDATE_PO] Trying to find ID:', id);
        const poRes = await tx.$queryRawUnsafe(`SELECT * FROM purchaseorder WHERE id = ? AND store_id = ?`, id, storeId) as any[];        
        if (!poRes || poRes.length === 0) throw new Error(`PO with ID ${id} not found in Table purchaseorder for this Store`);
        const po = poRes[0];

        const newStatus = data.status;
        const actingUserId = data.user_id;

        if (newStatus === 'closed' || newStatus === 'partial') {
          const poItems = await tx.$queryRawUnsafe(`SELECT * FROM poitem WHERE po_id = ?`, id) as any[];
          const receivedItems = data.received_items || [];
          
          for (const item of poItems) {
            const updateInfo = receivedItems.find((ri: any) => ri.product_id === item.product_id);
            const currentReceived = Number(item.received_quantity) || 0;
            
            let increment = 0;
            if (newStatus === 'closed' && !updateInfo) {
              increment = item.quantity - currentReceived;
            } else if (updateInfo) {
              increment = updateInfo.increment;
            }

            if (increment > 0) {
              await tx.$executeRawUnsafe(
                `UPDATE poitem SET received_quantity = received_quantity + ? WHERE id = ?`,
                increment, item.id
              );

              // Update product stock (isolated by store_id implicitly by product ID, but we should be sure product belongs to store)
              // Recalculate HPP (Weighted Average Cost)
              const products = await tx.$queryRawUnsafe(`SELECT current_stock, purchase_price, selling_price FROM product WHERE id = ?`, item.product_id) as any[];
              if (products.length > 0) {
                const oldStock = Number(products[0].current_stock);
                const oldHpp = Number(products[0].purchase_price);
                const oldSellingPrice = Number(products[0].selling_price);
                const inPrice = Number(item.unit_cost);
                const newHpp = inPrice;

                // ── Rumus Harga Jual: margin% dipertahankan ──
                // margin% = ((hargaJual - HPP) / HPP) × 100
                // hargaJualBaru = HPP_baru × (1 + margin% / 100)
                let newSellingPrice = oldSellingPrice;

                if (newHpp !== oldHpp) {
                  let marginPercent = 20; // Default 20%
                  if (oldHpp > 0 && oldSellingPrice > oldHpp) {
                    marginPercent = ((oldSellingPrice - oldHpp) / oldHpp) * 100;
                  }
                  newSellingPrice = Math.ceil((newHpp * (1 + marginPercent / 100)) / 100) * 100;

                  // Safety: harga jual tidak boleh di bawah HPP
                  if (newSellingPrice <= newHpp) {
                    newSellingPrice = Math.ceil((newHpp * 1.1) / 100) * 100;
                  }
                }

                await tx.$executeRawUnsafe(
                  `UPDATE product SET current_stock = current_stock + ?, purchase_price = ?, selling_price = ? WHERE id = ? AND store_id = ?`,
                  increment, newHpp, newSellingPrice, item.product_id, storeId
                );
              }

              if (actingUserId) {
                await tx.$executeRawUnsafe(
                  `INSERT INTO stocklog (product_id, user_id, type, quantity_change, purchase_price, reference_id, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW())`,
                  item.product_id, actingUserId, 'restock', increment, Number(item.unit_cost), `PO-${id}`
                );
              }
            }
          }
        }

        const updatedPoItems = await tx.$queryRawUnsafe(`SELECT * FROM poitem WHERE po_id = ?`, id) as any[];
        const currentPayableCost = updatedPoItems.reduce((acc, item: any) => acc + (item.received_quantity * Number(item.unit_cost)), 0);

        // Determine actual status based on fulfillment
        let finalStatus = newStatus;
        if (newStatus === 'closed' || newStatus === 'partial') {
          const isFullyReceived = updatedPoItems.every((item: any) => 
            Number(item.received_quantity) >= Number(item.quantity)
          );
          finalStatus = isFullyReceived ? 'closed' : 'partial';
        }

        await tx.$executeRawUnsafe(
          `UPDATE purchaseorder SET status = ?, total_cost = ? WHERE id = ? AND store_id = ?`,
          finalStatus, currentPayableCost > 0 ? currentPayableCost : Number(po.total_cost), id, storeId
        );

        if (actingUserId) {
          await AuditLogService.log(
            actingUserId,
            storeId,
            'Update Status PO',
            'PurchaseOrder',
            { status: 'open', total_cost: 0 },
            { status: finalStatus, total_cost: currentPayableCost, po_id: id }
          );
        }

        return { id, status: finalStatus };
      } catch (error: any) {
        console.error('[SERVICE_PO_UPDATE_RAW_ERROR]', error);
        throw error;
      }
    });
  }
}
