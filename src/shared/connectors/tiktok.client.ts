import { createHmac } from "node:crypto";
import type {
  MarketplaceClient,
  MarketplaceOrder,
  TokenPair,
} from "./marketplace.interface";

const TIKTOK_BASE_URL = "https://open-api.tiktokglobalshop.com";

export function signTiktokRequest(
  path: string,
  params: Record<string, string>,
  body = ""
): string {
  const appSecret = process.env.TIKTOK_APP_SECRET ?? "";
  const sortedKeys = Object.keys(params)
    .filter((k) => k !== "sign" && k !== "access_token")
    .sort();
  const paramStr = sortedKeys.map((k) => `${k}${params[k]}`).join("");
  const baseString = `${appSecret}${path}${paramStr}${body}${appSecret}`;
  return createHmac("sha256", appSecret).update(baseString).digest("hex");
}

export const tiktokClient: MarketplaceClient = {
  async updateStock({ accessToken, externalShopId, externalItemId, externalSkuId, stock }) {
    const path = `/product/202309/products/${externalItemId}/inventory/update`;
    const timestamp = String(Math.floor(Date.now() / 1000));
    const appKey = process.env.TIKTOK_APP_KEY ?? "";
    const body = JSON.stringify({
      skus: [{ id: externalSkuId ?? externalItemId, inventory: [{ quantity: stock }] }],
    });
    const params = { app_key: appKey, shop_cipher: externalShopId, timestamp };
    const sign = signTiktokRequest(path, params, body);

    const qs = new URLSearchParams({ ...params, sign }).toString();
    const res = await fetch(`${TIKTOK_BASE_URL}${path}?${qs}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tts-access-token": accessToken,
      },
      body,
    });

    if (!res.ok) {
      throw new Error(`TikTok updateStock failed: ${res.status} ${await res.text()}`);
    }
  },

  async updatePrice({ accessToken, externalShopId, externalItemId, externalSkuId, price }) {
    const path = `/product/202309/products/${externalItemId}/prices/update`;
    const timestamp = String(Math.floor(Date.now() / 1000));
    const appKey = process.env.TIKTOK_APP_KEY ?? "";
    const body = JSON.stringify({
      skus: [{ id: externalSkuId ?? externalItemId, price: { amount: String(price), currency: "IDR" } }],
    });
    const params = { app_key: appKey, shop_cipher: externalShopId, timestamp };
    const sign = signTiktokRequest(path, params, body);

    const qs = new URLSearchParams({ ...params, sign }).toString();
    const res = await fetch(`${TIKTOK_BASE_URL}${path}?${qs}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tts-access-token": accessToken,
      },
      body,
    });

    if (!res.ok) {
      throw new Error(`TikTok updatePrice failed: ${res.status} ${await res.text()}`);
    }
  },

  async refreshToken({ refreshToken }): Promise<TokenPair> {
    const appKey = process.env.TIKTOK_APP_KEY ?? "";
    const appSecret = process.env.TIKTOK_APP_SECRET ?? "";
    const url = `https://auth.tiktok-shops.com/api/v2/token/refresh?app_key=${appKey}&app_secret=${appSecret}&refresh_token=${refreshToken}&grant_type=refresh_token`;

    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`TikTok refreshToken failed: ${res.status} ${await res.text()}`);
    }

    const json = (await res.json()) as {
      data: {
        access_token: string;
        refresh_token: string;
        access_token_expire_in: number;
      };
    };

    return {
      accessToken: json.data.access_token,
      refreshToken: json.data.refresh_token,
      expiresInSeconds: json.data.access_token_expire_in,
    };
  },

  async getOrders({ accessToken, externalShopId, from, to }): Promise<MarketplaceOrder[]> {
    const path = "/order/202309/orders/search";
    const timestamp = String(Math.floor(Date.now() / 1000));
    const appKey = process.env.TIKTOK_APP_KEY ?? "";
    const body = JSON.stringify({
      create_time_ge: Math.floor(from.getTime() / 1000),
      create_time_lt: Math.floor(to.getTime() / 1000),
    });
    const params = { app_key: appKey, shop_cipher: externalShopId, timestamp, page_size: "50" };
    const sign = signTiktokRequest(path, params, body);

    const qs = new URLSearchParams({ ...params, sign }).toString();
    const res = await fetch(`${TIKTOK_BASE_URL}${path}?${qs}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tts-access-token": accessToken,
      },
      body,
    });

    if (!res.ok) {
      throw new Error(`TikTok getOrders failed: ${res.status} ${await res.text()}`);
    }
    return [];
  },
};
