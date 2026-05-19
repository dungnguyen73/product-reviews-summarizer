import { Router } from "express";
import { healthRouter } from "./health.routes";
import { productsRouter } from "./products.routes";
import { reviewsRouter } from "./reviews.routes";

export const apiRouter = Router();

apiRouter.use("/health", healthRouter);
apiRouter.use("/products", productsRouter);
apiRouter.use("/reviews", reviewsRouter);
