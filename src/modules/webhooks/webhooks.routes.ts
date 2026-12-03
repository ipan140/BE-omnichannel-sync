import { Elysia } from "elysia";
import { webhooksController } from "./webhooks.controller";
import { orderWebhookSchema } from "./webhooks.schema";
import { verifyWebhookSignature } from "./webhooks.service";

export const webhooksRoutes = new Elysia({ prefix: "/api/webhooks", tags: ["Webhooks"] })
  .post(
    "/orders",
    ({ body, headers, set }) => {
      const secret = process.env.WEBHOOK_SECRET;
      const sig = headers["x-webhook-signature"];
      if (!verifyWebhookSignature(JSON.stringify(body), sig, secret)) {
        set.status = 401;
        return { error: "Invalid webhook signature" };
      }
      return webhooksController.receiveOrder(body, set);
    },
    { body: orderWebhookSchema }
  );
