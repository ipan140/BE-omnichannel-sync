import type { Marketplace } from "@prisma/client";
import { prisma } from "../../shared/database";

export const marketplacesRepository = {
  findByTenant(tenantId: string) {
    return prisma.marketplaceConfig.findMany({
      where: { tenantId },
      select: {
        id: true,
        marketplace: true,
        name: true,
        apiKey: true,
        baseUrl: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: "desc" },
    });
  },

  create(data: {
    tenantId: string;
    marketplace: Marketplace;
    name: string;
    apiKey: string;
    apiSecret: string;
    baseUrl?: string;
    webhookSecret?: string;
  }) {
    return prisma.marketplaceConfig.create({
      data,
      select: {
        id: true,
        marketplace: true,
        name: true,
        baseUrl: true,
        isActive: true,
        createdAt: true,
      },
    });
  },

  updateByIdAndTenant(
    id: string,
    tenantId: string,
    data: {
      name?: string;
      apiKey?: string;
      apiSecret?: string;
      baseUrl?: string;
      webhookSecret?: string;
      isActive?: boolean;
    }
  ) {
    return prisma.marketplaceConfig.updateMany({
      where: { id, tenantId },
      data,
    });
  },

  deleteByIdAndTenant(id: string, tenantId: string) {
    return prisma.marketplaceConfig.deleteMany({
      where: { id, tenantId },
    });
  },
};
