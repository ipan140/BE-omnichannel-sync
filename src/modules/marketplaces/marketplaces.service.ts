import { encryptToken } from "../../shared/crypto";
import { marketplacesRepository } from "./marketplaces.repository";
import type {
  CreateMarketplaceConfigInput,
  UpdateMarketplaceConfigInput,
} from "./marketplaces.schema";

export const marketplacesService = {
  list(tenantId: string) {
    return marketplacesRepository.findByTenant(tenantId);
  },

  create(tenantId: string, input: CreateMarketplaceConfigInput) {
    return marketplacesRepository.create({
      tenantId,
      marketplace: input.marketplace,
      name: input.name,
      apiKey: input.apiKey,
      apiSecret: encryptToken(input.apiSecret),
      baseUrl: input.baseUrl,
      webhookSecret: input.webhookSecret ? encryptToken(input.webhookSecret) : undefined,
    });
  },

  async update(id: string, tenantId: string, input: UpdateMarketplaceConfigInput) {
    const res = await marketplacesRepository.updateByIdAndTenant(id, tenantId, {
      name: input.name,
      apiKey: input.apiKey,
      apiSecret: input.apiSecret ? encryptToken(input.apiSecret) : undefined,
      baseUrl: input.baseUrl,
      webhookSecret: input.webhookSecret ? encryptToken(input.webhookSecret) : undefined,
      isActive: input.isActive,
    });
    if (res.count === 0) throw new Error("CONFIG_NOT_FOUND");
    return { updated: true };
  },

  async remove(id: string, tenantId: string) {
    const res = await marketplacesRepository.deleteByIdAndTenant(id, tenantId);
    if (res.count === 0) throw new Error("CONFIG_NOT_FOUND");
    return { deleted: true };
  },
};
