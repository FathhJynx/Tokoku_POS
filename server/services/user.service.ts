import { prisma } from '@/server/db/prisma';
import { Prisma } from '@prisma/client';

export class UserService {
  static async getAll() {
    return prisma.user.findMany({
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
      }
    });
  }

  static async getById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
      }
    });
  }

  static async create(data: any) {
    const user = await prisma.user.create({
      data: {
        username: data.username,
        email: data.email,
        password_hash: data.password || 'default_hashed_password',
        role: data.role || 'cashier',
        pin_code: data.pin_code,
      },
    });
    const { password_hash, pin_code, ...safeUser } = user;
    return safeUser;
  }

  static async update(id: string, data: any) {
    const user = await prisma.user.update({
      where: { id },
      data: {
        username: data.username,
        email: data.email,
        role: data.role,
        pin_code: data.pin_code,
        ...(data.password ? { password_hash: data.password } : {}),
      },
    });
    const { password_hash, pin_code, ...safeUser } = user;
    return safeUser;
  }

  static async delete(id: string) {
    return prisma.user.delete({
      where: { id },
    });
  }
}
