import { prisma } from "../lib/prisma";
import type { PaginationInput } from "../schemas/common.schema";

const productListSelect = {
  id: true,
  name: true,
  price: true,
  _count: {
    select: { reviews: true },
  },
} as const;

const productDetailSelect = {
  id: true,
  name: true,
  description: true,
  price: true,
} as const;

export type ProductListItem = {
  id: string;
  name: string;
  price: { toString(): string };
  _count: { reviews: number };
};

export type ProductDetail = {
  id: string;
  name: string;
  description: string | null;
  price: { toString(): string };
};

export const productRepository = {
  findMany({ limit, offset }: PaginationInput) {
    return prisma.product.findMany({
      select: productListSelect,
      orderBy: { name: "asc" },
      take: limit,
      skip: offset,
    });
  },

  findById(id: string) {
    return prisma.product.findUnique({
      where: { id },
      select: productDetailSelect,
    });
  },

  existsById(id: string) {
    return prisma.product.findUnique({
      where: { id },
      select: { id: true },
    });
  },
};
