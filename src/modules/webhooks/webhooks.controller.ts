import { webhooksService } from "./webhooks.service";
import type { OrderWebhookInput } from "./webhooks.schema";

export const webhooksController = {
  async receiveOrder(body: OrderWebhookInput, set: { status?: number | string }) {
    try {
      return await webhooksService.handleOrderWebhook(body);
    } catch (err) {
      if (err instanceof Error && err.message === "SHOP_NOT_FOUND") {
        set.status = 404;
        return { error: "Shop not found" };
      }
      set.status = 500;
      return { error: err instanceof Error ? err.message : "Webhook error" };
    }
  },

  async retry(id: string, tenantId: string, set: { status?: number | string }) {
    try {
      return await webhooksService.retryEvent(id, tenantId);
    } catch (err) {
      if (err instanceof Error && err.message === "WEBHOOK_NOT_FOUND") {
        set.status = 404;
        return { error: "Webhook event not found" };
      }
      set.status = 500;
      return { error: err instanceof Error ? err.message : "Webhook retry error" };
    }
  },
};
