import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";

type RequestSource = "body" | "query" | "params";

declare global {
  namespace Express {
    interface Locals {
      validated?: Partial<Record<RequestSource, unknown>>;
    }
  }
}

export function validate(schema: ZodType, source: RequestSource = "body") {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      next(result.error);
      return;
    }

    res.locals.validated = {
      ...res.locals.validated,
      [source]: result.data,
    };
    next();
  };
}

export function getValidated<T>(
  res: Response,
  source: RequestSource,
): T {
  const value = res.locals.validated?.[source];
  if (value === undefined) {
    throw new Error(`Missing validated ${source}`);
  }
  return value as T;
}
