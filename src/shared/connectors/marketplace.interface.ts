export interface MarketplaceOrderItem {
  externalItemId: string;
  externalSkuId?: string;
  quantity: number;
}

export interface MarketplaceOrder {
  externalOrderId: string;
  status: string;
  items: MarketplaceOrderItem[];
  createdAt: Date;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresInSeconds: number;
}

export interface MarketplaceClient {
  updateStock(params: {
    accessToken: string;
    externalShopId: string;
    externalItemId: string;
    externalSkuId?: string | null;
    stock: number;
  }): Promise<void>;

  updatePrice(params: {
    accessToken: string;
    externalShopId: string;
    externalItemId: string;
    externalSkuId?: string | null;
    price: number;
  }): Promise<void>;

  refreshToken(params: {
    refreshToken: string;
    externalShopId: string;
  }): Promise<TokenPair>;

  getOrders(params: {
    accessToken: string;
    externalShopId: string;
    from: Date;
    to: Date;
  }): Promise<MarketplaceOrder[]>;
}
