import { createHmac } from "node:crypto";
import type {
  MarketplaceClient,
  MarketplaceOrder,
  TokenPair,
} from "./marketplace.interface";

const SHOPEE_BASE_URL = "https://partner.shopeemobile.com";

export function signShopeeRequest(path: string, timestamp: number, accessToken = "", shopId = ""): string {
  const partnerId = process.env.SHOPEE_PARTNER_ID ?? "";
  const partnerKey = process.env.SHOPEE_PARTNER_KEY ?? "";
  const baseString = `${partnerId}${path}${timestamp}${accessToken}${shopId}`;
  return createHmac("sha256", partnerKey).update(baseString).digest("hex");
}

export const shopeeClient: MarketplaceClient = {
  async updateStock({ accessToken, externalShopId, externalItemId, externalSkuId, stock }) {
    const path = "/api/v2/product/update_stock";
    const timestamp = Math.floor(Date.now() / 1000);
    const sign = signShopeeRequest(path, timestamp, accessToken, externalShopId);
    const partnerId = process.env.SHOPEE_PARTNER_ID ?? "";

    const url = `${SHOPEE_BASE_URL}${path}?partner_id=${partnerId}&timestamp=${timestamp}&access_token=${accessToken}&shop_id=${externalShopId}&sign=${sign}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        item_id: Number(externalItemId),
        stock_list: [
          {
            model_id: externalSkuId ? Number(externalSkuId) : 0,
            seller_stock: [{ stock }],
          },
        ],
      }),
    });

    if (!res.ok) {
      throw new Error(`Shopee updateStock failed: ${res.status} ${await res.text()}`);
    }
  },

  async updatePrice({ accessToken, externalShopId, externalItemId, externalSkuId, price }) {
    const path = "/api/v2/product/update_price";
    const timestamp = Math.floor(Date.now() / 1000);
    const sign = signShopeeRequest(path, timestamp, accessToken, externalShopId);
    const partnerId = process.env.SHOPEE_PARTNER_ID ?? "";

    const url = `${SHOPEE_BASE_URL}${path}?partner_id=${partnerId}&timestamp=${timestamp}&access_token=${accessToken}&shop_id=${externalShopId}&sign=${sign}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        item_id: Number(externalItemId),
        price_list: [
          {
            model_id: externalSkuId ? Number(externalSkuId) : 0,
            original_price: price,
          },
        ],
      }),
    });

    if (!res.ok) {
      throw new Error(`Shopee updatePrice failed: ${res.status} ${await res.text()}`);
    }
  },

  async refreshToken({ refreshToken, externalShopId }): Promise<TokenPair> {
    const path = "/api/v2/auth/access_token/get";
    const timestamp = Math.floor(Date.now() / 1000);
    const sign = signShopeeRequest(path, timestamp);
    const partnerId = process.env.SHOPEE_PARTNER_ID ?? "";

    const url = `${SHOPEE_BASE_URL}${path}?partner_id=${partnerId}&timestamp=${timestamp}&sign=${sign}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        refresh_token: refreshToken,
        partner_id: Number(partnerId),
        shop_id: Number(externalShopId),
      }),
    });

    if (!res.ok) {
      throw new Error(`Shopee refreshToken failed: ${res.status} ${await res.text()}`);
    }

    const data = (await res.json()) as {
      access_token: string;
      refresh_token: string;
      expire_in: number;
    };

    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresInSeconds: data.expire_in,
    };
  },

  async getOrders({ accessToken, externalShopId, from, to }): Promise<MarketplaceOrder[]> {
    const path = "/api/v2/order/get_order_list";
    const timestamp = Math.floor(Date.now() / 1000);
    const sign = signShopeeRequest(path, timestamp, accessToken, externalShopId);
    const partnerId = process.env.SHOPEE_PARTNER_ID ?? "";

    const timeFrom = Math.floor(from.getTime() / 1000);
    const timeTo = Math.floor(to.getTime() / 1000);
    const url = `${SHOPEE_BASE_URL}${path}?partner_id=${partnerId}&timestamp=${timestamp}&access_token=${accessToken}&shop_id=${externalShopId}&sign=${sign}&time_range_field=create_time&time_from=${timeFrom}&time_to=${timeTo}&page_size=50`;

    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Shopee getOrders failed: ${res.status} ${await res.text()}`);
    }
    return [];
  },
};
