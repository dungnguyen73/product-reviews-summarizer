import { AppError } from "../errors/AppError";
import { reviewRepository } from "../repositories/review.repository";
import type { PaginationInput } from "../schemas/common.schema";
import type { CreateReviewInput } from "../schemas/review.schema";
import { productService } from "./product.service";

export const reviewService = {
  async listByProductId(productId: string, pagination: PaginationInput) {
    await productService.ensureExists(productId);
    return reviewRepository.findByProductId(productId, pagination);
  },

  async getById(id: string) {
    const review = await reviewRepository.findById(id);
    if (!review) {
      throw new AppError(404, "Review not found");
    }
    return review;
  },

  async create(productId: string, input: CreateReviewInput) {
    await productService.ensureExists(productId);
    return reviewRepository.create({
      productId,
      ...input,
    });
  },

  async createSummaryForProductReviews(productId: string): Promise<string> {
    await productService.ensureExists(productId);
    // const reviews = await reviewRepository.findByProductId(productId);
    const listOfLast10Reviews = await reviewRepository.findByProductId(productId, {
      limit: 10,
      offset: 0,
    });

    // TODO: call LLM to summarize the reviews
    
    return "";
  }
};

