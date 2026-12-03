import {
  BadRequestException,
  createParamDecorator,
  ExecutionContext,
  Injectable,
  NestMiddleware,
} from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';

export interface PageParams {
  page: number;
  limit: number;
  skip: number;
}

export interface Paginated<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

type RequestWithPage = Request & { pagination?: PageParams };

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

@Injectable()
export class PaginationMiddleware implements NestMiddleware {
  use(req: RequestWithPage, _res: Response, next: NextFunction) {
    const parsed = querySchema.safeParse(req.query);
    if (!parsed.success) {
      throw new BadRequestException({
        message: 'Invalid pagination parameters',
        errors: parsed.error.issues.map((i) => ({
          field: i.path.join('.'),
          message: i.message,
        })),
      });
    }

    const { page, limit } = parsed.data;
    req.pagination = { page, limit, skip: (page - 1) * limit };
    next();
  }
}

export const Pagination = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): PageParams => {
    const req = ctx.switchToHttp().getRequest<RequestWithPage>();
    if (!req.pagination) {
      throw new Error('PaginationMiddleware is not applied to this route');
    }
    return req.pagination;
  },
);

export function paginate<T>(
  data: T[],
  total: number,
  { page, limit }: PageParams,
): Paginated<T> {
  return {
    data,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}