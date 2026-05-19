import { prisma } from "../lib/prisma";

const summarySelect = {
  id: true,
  productId: true,
  content: true,
  generatedAt: true,
  expiresAt: true,
} as const;

export type SummaryRecord = {
  id: number;
  productId: string;
  content: string;
  generatedAt: Date;
  expiresAt: Date;
};

export type UpsertSummaryData = {
  productId: string;
  content: string;
  expiresAt: Date;
};

export const summaryRepository = {
  findByProductId(productId: string) {
    return prisma.summary.findUnique({
      where: { productId },
      select: summarySelect,
    });
  },

  upsert(data: UpsertSummaryData) {
    return prisma.summary.upsert({
      where: { productId: data.productId },
      create: {
        productId: data.productId,
        content: data.content,
        expiresAt: data.expiresAt,
      },
      update: {
        content: data.content,
        generatedAt: new Date(),
        expiresAt: data.expiresAt,
      },
      select: summarySelect,
    });
  },
};
