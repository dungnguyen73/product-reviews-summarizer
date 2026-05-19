import { z } from "zod";
import { paginationSchema } from "./common.schema";

export const productIdParamSchema = z.object({
  id: z.string().min(1),
});

export const productIdNestedParamSchema = z.object({
  productId: z.string().min(1),
});

export const listProductsQuerySchema = paginationSchema;

export type ProductIdParam = z.infer<typeof productIdParamSchema>;
export type ProductIdNestedParam = z.infer<typeof productIdNestedParamSchema>;
export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;
