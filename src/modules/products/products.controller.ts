import { productsService } from "./products.service";
import type { CreateProductInput, MapListingInput, UpdateProductInput } from "./products.schema";

export const productsController = {
  async list(tenantId: string) {
    const products = await productsService.listProducts(tenantId);
    return { products };
  },

  async create(tenantId: string, body: CreateProductInput, set: { status?: number | string }) {
    const product = await productsService.createProduct(tenantId, body);
    set.status = 201;
    return { product };
  },

  async mapListing(
    tenantId: string,
    productId: string,
    body: MapListingInput,
    set: { status?: number | string }
  ) {
    try {
      const listing = await productsService.mapListing(tenantId, productId, body);
      set.status = 201;
      return { listing };
    } catch (err) {
      if (err instanceof Error && (err.message === "PRODUCT_NOT_FOUND" || err.message === "SHOP_NOT_FOUND")) {
        set.status = 404;
        return { error: err.message };
      }
      throw err;
    }
  },

  async update(
    tenantId: string,
    id: string,
    body: UpdateProductInput,
    set: { status?: number | string }
  ) {
    try {
      return await productsService.updateProduct(tenantId, id, body);
    } catch (err) {
      if (err instanceof Error && err.message === "PRODUCT_NOT_FOUND") {
        set.status = 404;
        return { error: "Product not found" };
      }
      throw err;
    }
  },

  async remove(tenantId: string, id: string, set: { status?: number | string }) {
    try {
      return await productsService.deleteProduct(tenantId, id);
    } catch (err) {
      if (err instanceof Error && err.message === "PRODUCT_NOT_FOUND") {
        set.status = 404;
        return { error: "Product not found" };
      }
      throw err;
    }
  },
};
