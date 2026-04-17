import { prisma } from '@/lib/prisma';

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
    return prisma.shift.create({
      data: {
        store_id: data.store_id,
        user_id: data.user_id,
        opening_balance: data.opening_balance,
        status: 'open',
      },
    });
  }

  static async closeShift(id: number, data: any) {
    return prisma.shift.update({
      where: { id },
      data: {
        actual_closing_balance: data.actual_closing_balance,
        closing_time: data.closing_time ? new Date(data.closing_time) : new Date(),
        status: 'closed',
      },
    });
  }
}
