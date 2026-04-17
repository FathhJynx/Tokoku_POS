import { prisma } from '@/lib/prisma';

export class AuditLogService {
  static async getAll() {
    return prisma.auditLog.findMany({
      include: {
        user: { select: { username: true } }
      },
      orderBy: { created_at: 'desc' }
    });
  }

  static async create(data: any) {
    return prisma.auditLog.create({
      data: {
        user_id: data.user_id,
        action: data.action,
        target_table: data.target_table,
        old_values: data.old_values,
        new_values: data.new_values,
      }
    });
  }
}
