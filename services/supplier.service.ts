import { prisma } from '@/lib/prisma';

export class SupplierService {
  static async getAll() {
    return prisma.supplier.findMany();
  }

  static async getById(id: number) {
    return prisma.supplier.findUnique({
      where: { id },
    });
  }

  static async create(data: any) {
    return prisma.supplier.create({
      data: {
        name: data.name,
        contact_person: data.contact_person,
        phone: data.phone,
      },
    });
  }

  static async update(id: number, data: any) {
    return prisma.supplier.update({
      where: { id },
      data: {
        name: data.name,
        contact_person: data.contact_person,
        phone: data.phone,
      },
    });
  }

  static async delete(id: number) {
    return prisma.supplier.delete({
      where: { id },
    });
  }
}
