import { prisma } from '@/server/db/prisma';

export class AuditLogService {
  static async getAll(storeId?: number) {
    const where = storeId ? { store_id: storeId } : {};
    return prisma.auditLog.findMany({
      where,
      include: {
        user: { select: { username: true, role: true } }
      },
      orderBy: { created_at: 'desc' }
    });
  }

  static async create(data: any) {
    return prisma.auditLog.create({
      data: {
        store_id: data.store_id,
        user_id: data.user_id,
        action: data.action,
        target_table: data.target_table,
        old_values: data.old_values ?? null,
        new_values: data.new_values ?? null,
      }
    });
  }

  /**
   * Convenient fire-and-forget logger for use inside other services.
   * Errors are caught silently so they never break the parent operation.
   */
  static async log(
    userId: string,
    storeId: number,
    action: string,
    targetTable: string,
    oldValues?: any,
    newValues?: any
  ) {
    try {
      await prisma.auditLog.create({
        data: {
          user_id: userId,
          store_id: storeId,
          action,
          target_table: targetTable,
          old_values: oldValues ?? undefined,
          new_values: newValues ?? undefined,
        }
      });
    } catch (e) {
      console.error('[AUDIT_LOG_SILENT_ERROR]', e);
    }
  }
}
