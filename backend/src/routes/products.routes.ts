import { Router } from "express";
import { listProducts, getProductById } from "../controllers/product.controller";
import {
  createReview,
  createSummaryForProductReviews,
  listReviewsByProduct,
} from "../controllers/review.controller";
import { getSummaryByProduct } from "../controllers/summary.controller";
import { validate } from "../middleware/validate";
import {
  listProductsQuerySchema,
  productIdNestedParamSchema,
  productIdParamSchema,
} from "../schemas/product.schema";
import {
  createReviewSchema,
  listReviewsQuerySchema,
} from "../schemas/review.schema";

export const productsRouter = Router();

productsRouter.get(
  "/",
  validate(listProductsQuerySchema, "query"),
  listProducts,
);

productsRouter.get(
  "/:productId/reviews",
  validate(productIdNestedParamSchema, "params"),
  validate(listReviewsQuerySchema, "query"),
  listReviewsByProduct,
);

productsRouter.post(
  "/:productId/reviews",
  validate(productIdNestedParamSchema, "params"),
  validate(createReviewSchema, "body"),
  createReview,
);

productsRouter.get(
  "/:productId/summary",
  validate(productIdNestedParamSchema, "params"),
  getSummaryByProduct,
);

productsRouter.get(
  "/:id",
  validate(productIdParamSchema, "params"),
  getProductById,
);


productsRouter.post(
  "/:productId/reviews/summarize",
  validate(productIdNestedParamSchema, "params"),
  createSummaryForProductReviews
);