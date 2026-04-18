import { prisma } from '@/server/db/prisma';

export class CategoryService {
  static async getAll(storeId?: number) {
    return prisma.category.findMany({
      where: storeId ? { store_id: storeId } : {}
    });
  }

  static async getById(id: number) {
    return prisma.category.findUnique({
      where: { id },
    });
  }

  static async create(name: string, storeId: number) {
    return prisma.category.create({
      data: { name, store_id: storeId },
    });
  }

  static async update(id: number, name: string) {
    return prisma.category.update({
      where: { id },
      data: { name },
    });
  }

  static async delete(id: number) {
    return prisma.category.delete({
      where: { id },
    });
  }
}
