import { prisma } from '@/server/db/prisma';
import { AuditLogService } from './audit-log.service';

export class ShiftService {
  static async getAll() {
    return prisma.shift.findMany({
      include: { user: { select: { username: true } } },
      orderBy: { opening_time: 'desc' },
    });
  }

  static async getById(id: number) {
    return prisma.shift.findUnique({
      where: { id },
      include: {
        user: { select: { username: true } },
        sales: true,
      }
    });
  }

  static async openShift(data: any) {
    if (!data.store_id) throw new Error("Store ID is required to open shift");
    const shift = await prisma.shift.create({
      data: {
        store_id: data.store_id,
        user_id: data.user_id,
        opening_balance: data.opening_balance,
        status: 'open',
      },
    });

    await AuditLogService.log(
      data.user_id,
      data.store_id,
      'Buka Shift',
      'Shift',
      null,
      { shift_id: shift.id, opening_balance: data.opening_balance }
    );

    return shift;
  }

  static async closeShift(id: number, data: any) {
    const shift = await prisma.shift.update({
      where: { id },
      data: {
        actual_closing_balance: data.actual_closing_balance,
        closing_time: data.closing_time ? new Date(data.closing_time) : new Date(),
        status: 'closed',
      },
    });

    await AuditLogService.log(
      shift.user_id,
      shift.store_id,
      'Tutup Shift',
      'Shift',
      { actual_closing_balance: null, status: 'open' },
      { actual_closing_balance: shift.actual_closing_balance, status: 'closed' }
    );

    return shift;
  }
}
