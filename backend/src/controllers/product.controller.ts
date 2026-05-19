import type { NextFunction, Request, Response } from "express";
import { getValidated } from "../middleware/validate";
import { productService } from "../services/product.service";
import type { ApiSuccessResponse } from "../types/api";
import type {
  ListProductsQuery,
  ProductIdParam,
} from "../schemas/product.schema";

export async function listProducts(
  _req: Request,
  res: Response<ApiSuccessResponse<unknown>>,
  next: NextFunction,
): Promise<void> {
  try {
    const query = getValidated<ListProductsQuery>(res, "query");
    const products = await productService.list(query);
    res.status(200).json({ success: true, data: products });
  } catch (error) {
    next(error);
  }
}

export async function getProductById(
  _req: Request,
  res: Response<ApiSuccessResponse<unknown>>,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = getValidated<ProductIdParam>(res, "params");
    const product = await productService.getById(id);
    res.status(200).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}
