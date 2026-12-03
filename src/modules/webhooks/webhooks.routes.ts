import { Elysia } from "elysia";
import { webhooksController } from "./webhooks.controller";
import { orderWebhookSchema } from "./webhooks.schema";

export const webhooksRoutes = new Elysia({ prefix: "/api/webhooks", tags: ["Webhooks"] })
  .post(
    "/orders",
    ({ body, set }) => webhooksController.receiveOrder(body, set),
    { body: orderWebhookSchema }
  );
