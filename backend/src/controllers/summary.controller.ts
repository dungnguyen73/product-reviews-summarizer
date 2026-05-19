import type { NextFunction, Request, Response } from "express";
import { getValidated } from "../middleware/validate";
import { summaryService } from "../services/summary.service";
import type { ApiSuccessResponse } from "../types/api";
import type { ProductIdNestedParam } from "../schemas/product.schema";

export async function getSummaryByProduct(
  _req: Request,
  res: Response<ApiSuccessResponse<unknown>>,
  next: NextFunction,
): Promise<void> {
  try {
    const { productId } = getValidated<ProductIdNestedParam>(res, "params");
    const summary = await summaryService.getValidByProductId(productId);
    res.status(200).json({ success: true, data: summary });
  } catch (error) {
    next(error);
  }
}
