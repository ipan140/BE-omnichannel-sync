import { createHmac, timingSafeEqual } from "node:crypto";
import { syncService } from "../sync/sync.service";
import { webhooksRepository } from "./webhooks.repository";
import type { OrderWebhookInput } from "./webhooks.schema";

export function verifyWebhookSignature(
  rawBody: string,
  signature: string | undefined,
  secret: string | undefined
): boolean {
  if (!secret) return true; // Skip verification if secret not configured in dev
  if (!signature) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(signature, "utf8");
  const b = Buffer.from(expected, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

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

  async retryEvent(id: string, tenantId: string) {
    const event = await webhooksRepository.findByIdAndTenant(id, tenantId);
    if (!event) throw new Error("WEBHOOK_NOT_FOUND");
    if (event.status === "PROCESSED") {
      return { eventId: event.id, status: "PROCESSED", retried: false };
    }

    const payload = event.payload as OrderWebhookInput;
    try {
      for (const item of payload.items ?? []) {
        const listing = await webhooksRepository.findListing(
          event.shopId,
          item.externalItemId,
          item.externalSkuId
        );
        if (!listing) continue;

        await syncService.adjustAndFanOut({
          productId: listing.productId,
          delta: -item.quantity,
          type: "ORDER_DEDUCT",
          reference: event.idempotency,
        });
      }

      await webhooksRepository.markProcessed(event.id);
      return { eventId: event.id, status: "PROCESSED", retried: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Webhook retry failed";
      await webhooksRepository.markFailed(event.id, msg, event.retryCount);
      throw err;
    }
  },
};
