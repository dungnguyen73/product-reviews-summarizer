import { AppError } from "../errors/AppError";
import { summaryRepository } from "../repositories/summary.repository";
import { productService } from "./product.service";

export const summaryService = {
  async getValidByProductId(productId: string) {
    await productService.ensureExists(productId);

    const summary = await summaryRepository.findByProductId(productId);
    if (!summary) {
      throw new AppError(404, "Summary not found");
    }

    if (summary.expiresAt <= new Date()) {
      throw new AppError(404, "Summary expired");
    }

    return summary;
  },
};
