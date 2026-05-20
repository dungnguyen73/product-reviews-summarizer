import type { NextFunction, Request, Response } from "express";
import { getValidated } from "../middleware/validate";
import { reviewService } from "../services/review.service";
import type { ApiSuccessResponse } from "../types/api";
import type { ProductIdNestedParam } from "../schemas/product.schema";
import type {
  CreateReviewInput,
  ListReviewsQuery,
  ReviewIdParam,
} from "../schemas/review.schema";

export async function listReviewsByProduct(
  _req: Request,
  res: Response<ApiSuccessResponse<unknown>>,
  next: NextFunction,
): Promise<void> {
  try {
    const { productId } = getValidated<ProductIdNestedParam>(res, "params");
    const query = getValidated<ListReviewsQuery>(res, "query");
    const reviews = await reviewService.listByProductId(productId, query);
    res.status(200).json({ success: true, data: reviews });
  } catch (error) {
    next(error);
  }
}

export async function createReview(
  _req: Request,
  res: Response<ApiSuccessResponse<unknown>>,
  next: NextFunction,
): Promise<void> {
  try {
    const { productId } = getValidated<ProductIdNestedParam>(res, "params");
    const body = getValidated<CreateReviewInput>(res, "body");
    const review = await reviewService.create(productId, body);
    res.status(201).json({ success: true, data: review });
  } catch (error) {
    next(error);
  }
}

export async function getReviewById(
  _req: Request,
  res: Response<ApiSuccessResponse<unknown>>,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = getValidated<ReviewIdParam>(res, "params");
    const review = await reviewService.getById(id);
    res.status(200).json({ success: true, data: review });
  } catch (error) {
    next(error);
  }
}


export async function createSummaryForProductReviews(
  _req: Request,
  res: Response<ApiSuccessResponse<unknown>>,
  next: NextFunction,
): Promise<void> {
  try {
    const { productId } = getValidated<ProductIdNestedParam>(res, "params");
    const { content } = _req.body as { content?: string };
    const summary = await reviewService.createSummaryForProductReviews(productId, content);
    res.status(200).json({ success: true, data: summary });
  } catch (error) {
    next(error);
  }
}
