import { prisma } from '@/server/db/prisma';

export class SupplierService {
  static async getAll(storeId: number) {
    return prisma.supplier.findMany({
      where: { store_id: storeId }
    });
  }

  static async getById(id: number, storeId: number) {
    return prisma.supplier.findFirst({
      where: { id, store_id: storeId },
    });
  }

  static async create(data: any) {
    return prisma.supplier.create({
      data: {
        store_id: Number(data.store_id),
        name: data.name,
        contact_person: data.contact_person,
        phone: data.phone,
      },
    });
  }

  static async update(id: number, storeId: number, data: any) {
    return prisma.supplier.update({
      where: { id, store_id: storeId },
      data: {
        name: data.name,
        contact_person: data.contact_person,
        phone: data.phone,
      },
    });
  }

  static async delete(id: number, storeId: number) {
    return prisma.supplier.delete({
      where: { id, store_id: storeId },
    });
  }
}
