import { syncService } from "../sync/sync.service";
import { webhooksRepository } from "./webhooks.repository";
import type { OrderWebhookInput } from "./webhooks.schema";

export const webhooksService = {
  async handleOrderWebhook(input: OrderWebhookInput) {
    const existing = await webhooksRepository.findByIdempotency(input.idempotencyKey);
    if (existing) {
      return { duplicate: true, eventId: existing.id, status: existing.status };
    }

    const shop = await webhooksRepository.findShop(input.shopId);
    if (!shop) {
      throw new Error("SHOP_NOT_FOUND");
    }

    const event = await webhooksRepository.createEvent({
      shopId: shop.id,
      marketplace: shop.marketplace,
      eventType: input.eventType,
      idempotency: input.idempotencyKey,
      payload: input,
    });

    try {
      for (const item of input.items) {
        const listing = await webhooksRepository.findListing(
          shop.id,
          item.externalItemId,
          item.externalSkuId
        );
        if (!listing) continue;

        await syncService.adjustAndFanOut({
          productId: listing.productId,
          delta: -item.quantity,
          type: "ORDER_DEDUCT",
          reference: input.idempotencyKey,
        });
      }

      await webhooksRepository.markProcessed(event.id);
      return { duplicate: false, eventId: event.id, status: "PROCESSED" };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Webhook processing failed";
      await webhooksRepository.markFailed(event.id, msg, event.retryCount);
      throw err;
    }
  },
};
