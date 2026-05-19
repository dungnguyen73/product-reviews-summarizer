import { Router } from "express";
import { getReviewById } from "../controllers/review.controller";
import { validate } from "../middleware/validate";
import { reviewIdParamSchema } from "../schemas/review.schema";

export const reviewsRouter = Router();

reviewsRouter.get(
  "/:id",
  validate(reviewIdParamSchema, "params"),
  getReviewById,
);
