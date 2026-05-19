import { z } from "zod";
import { paginationSchema } from "./common.schema";

export const reviewIdParamSchema = z.object({
  id: z.string().min(1),
});

export const createReviewSchema = z.object({
  author: z.string().max(255).optional(),
  rating: z.number().int().min(1).max(5).optional(),
  content: z.string().min(1),
});

export const listReviewsQuerySchema = paginationSchema;

export type ReviewIdParam = z.infer<typeof reviewIdParamSchema>;
export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type ListReviewsQuery = z.infer<typeof listReviewsQuerySchema>;
