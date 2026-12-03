import { prisma } from "../../shared/database";

export const authRepository = {
  findByEmail(email: string) {
    return prisma.tenant.findUnique({ where: { email } });
  },

  findById(id: string) {
    return prisma.tenant.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, createdAt: true },
    });
  },

  createTenant(data: { name: string; email: string; passwordHash: string }) {
    return prisma.tenant.create({
      data,
      select: { id: true, name: true, email: true, createdAt: true },
    });
  },
};
