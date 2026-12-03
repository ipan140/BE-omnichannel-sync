import { marketplacesService } from "./marketplaces.service";
import type {
  CreateMarketplaceConfigInput,
  UpdateMarketplaceConfigInput,
} from "./marketplaces.schema";

export const marketplacesController = {
  async list(tenantId: string) {
    const configs = await marketplacesService.list(tenantId);
    return { configs };
  },

  async create(
    tenantId: string,
    body: CreateMarketplaceConfigInput,
    set: { status?: number | string }
  ) {
    const config = await marketplacesService.create(tenantId, body);
    set.status = 201;
    return { config };
  },

  async update(
    id: string,
    tenantId: string,
    body: UpdateMarketplaceConfigInput,
    set: { status?: number | string }
  ) {
    try {
      return await marketplacesService.update(id, tenantId, body);
    } catch (err) {
      if (err instanceof Error && err.message === "CONFIG_NOT_FOUND") {
        set.status = 404;
        return { error: "Marketplace config not found" };
      }
      throw err;
    }
  },

  async remove(id: string, tenantId: string, set: { status?: number | string }) {
    try {
      return await marketplacesService.remove(id, tenantId);
    } catch (err) {
      if (err instanceof Error && err.message === "CONFIG_NOT_FOUND") {
        set.status = 404;
        return { error: "Marketplace config not found" };
      }
      throw err;
    }
  },
};
