import { syncService } from "./sync.service";
import type { AdjustStockInput } from "./sync.schema";

export const syncController = {
  async adjust(body: AdjustStockInput, set: { status?: number | string }) {
    try {
      return await syncService.adjustAndFanOut(body);
    } catch (err) {
      if (err instanceof Error && err.message === "PRODUCT_NOT_FOUND") {
        set.status = 404;
        return { error: "Product not found" };
      }
      throw err;
    }
  },

  async movements(tenantId: string, productId?: string, limit?: number) {
    const movements = await syncService.listMovements(tenantId, productId, limit);
    return { movements };
  },
};
