import type { NextFunction, Request, Response } from "express";
import { prisma } from "../lib/prisma";
import type { ApiSuccessResponse } from "../types/api";

type HealthData = {
  status: "ok";
  database: "connected";
};

export async function getHealth(
  _req: Request,
  res: Response<ApiSuccessResponse<HealthData>>,
  next: NextFunction,
): Promise<void> {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      success: true,
      data: {
        status: "ok",
        database: "connected",
      },
    });
  } catch (error) {
    next(error);
  }
}
