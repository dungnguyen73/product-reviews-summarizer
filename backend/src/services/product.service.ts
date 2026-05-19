import { AppError } from "../errors/AppError";
import {
  productRepository,
  type ProductDetail,
  type ProductListItem,
} from "../repositories/product.repository";
import type { PaginationInput } from "../schemas/common.schema";

type SerializedProductListItem = {
  id: string;
  name: string;
  price: string;
  reviewCount: number;
};

type SerializedProductDetail = {
  id: string;
  name: string;
  description: string | null;
  price: string;
};

function serializeListItem(product: ProductListItem): SerializedProductListItem {
  return {
    id: product.id,
    name: product.name,
    price: product.price.toString(),
    reviewCount: product._count.reviews,
  };
}

function serializeDetail(product: ProductDetail): SerializedProductDetail {
  return {
    id: product.id,
    name: product.name,
    description: product.description,
    price: product.price.toString(),
  };
}

export const productService = {
  async list(pagination: PaginationInput): Promise<SerializedProductListItem[]> {
    const products = await productRepository.findMany(pagination);
    return products.map(serializeListItem);
  },

  async getById(id: string): Promise<SerializedProductDetail> {
    const product = await productRepository.findById(id);
    if (!product) {
      throw new AppError(404, "Product not found");
    }
    return serializeDetail(product);
  },

  async ensureExists(id: string): Promise<void> {
    const product = await productRepository.existsById(id);
    if (!product) {
      throw new AppError(404, "Product not found");
    }
  },
};
