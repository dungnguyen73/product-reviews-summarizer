import { prisma } from "../lib/prisma";
import type { CreateReviewInput } from "../schemas/review.schema";
import type { PaginationInput } from "../schemas/common.schema";

const reviewSelect = {
  id: true,
  author: true,
  rating: true,
  content: true,
  createdAt: true,
  productId: true,
} as const;

export type ReviewRecord = {
  id: string;
  author: string | null;
  rating: number | null;
  content: string;
  createdAt: Date;
  productId: string;
};

export type CreateReviewData = CreateReviewInput & {
  productId: string;
};

export const reviewRepository = {
  findByProductId(productId: string, { limit, offset }: PaginationInput) {
    return prisma.review.findMany({
      where: { productId },
      select: reviewSelect,
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
    });
  },

  findById(id: string) {
    return prisma.review.findUnique({
      where: { id },
      select: reviewSelect,
    });
  },

  create(data: CreateReviewData) {
    return prisma.review.create({
      data: {
        productId: data.productId,
        content: data.content,
        ...(data.author !== undefined ? { author: data.author } : {}),
        ...(data.rating !== undefined ? { rating: data.rating } : {}),
      },
      select: reviewSelect,
    });
  },
};
