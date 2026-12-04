import { shopsRepository } from "../shops/shops.repository";
import { productsRepository } from "./products.repository";
import type { CreateProductInput, MapListingInput, UpdateProductInput } from "./products.schema";

export const productsService = {
  listProducts(tenantId: string) {
    return productsRepository.findByTenant(tenantId);
  },

  createProduct(tenantId: string, input: CreateProductInput) {
    return productsRepository.createProduct({
      tenantId,
      sku: input.sku,
      name: input.name,
      masterStock: input.masterStock,
      bufferStock: input.bufferStock ?? 0,
      minStock: input.minStock ?? 5,
      basePrice: input.basePrice,
    });
  },

  async mapListing(tenantId: string, productId: string, input: MapListingInput) {
    const product = await productsRepository.findByIdAndTenant(productId, tenantId);
    if (!product) throw new Error("PRODUCT_NOT_FOUND");

    const shop = await shopsRepository.findByIdAndTenant(input.shopId, tenantId);
    if (!shop) throw new Error("SHOP_NOT_FOUND");

    return productsRepository.upsertListing({
      productId: product.id,
      shopId: shop.id,
      marketplace: shop.marketplace,
      externalItemId: input.externalItemId,
      externalSkuId: input.externalSkuId ?? null,
      priceMarkupPct: input.priceMarkupPct ?? 0,
    });
  },

  async updateProduct(tenantId: string, id: string, input: UpdateProductInput) {
    const res = await productsRepository.updateByIdAndTenant(id, tenantId, input);
    if (res.count === 0) throw new Error("PRODUCT_NOT_FOUND");
    return { updated: true };
  },

  async deleteProduct(tenantId: string, id: string) {
    const res = await productsRepository.deleteByIdAndTenant(id, tenantId);
    if (res.count === 0) throw new Error("PRODUCT_NOT_FOUND");
    return { deleted: true };
  },
};
