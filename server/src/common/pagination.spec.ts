import { BadRequestException } from '@nestjs/common';
import type { Request, Response } from 'express';
import {
  paginate,
  PaginationMiddleware,
  type PageParams,
} from './pagination.js';

function run(query: Record<string, string>) {
  const req = { query } as unknown as Request & { pagination?: PageParams };
  const next = vi.fn();
  new PaginationMiddleware().use(req, {} as Response, next);
  return { req, next };
}

describe('PaginationMiddleware', () => {
  it('defaults to page 1, 10 per page', () => {
    const { req, next } = run({});
    expect(req.pagination).toEqual({ page: 1, limit: 10, skip: 0 });
    expect(next).toHaveBeenCalled();
  });

  it('parses query strings and works out the offset', () => {
    const { req } = run({ page: '3', limit: '25' });
    expect(req.pagination).toEqual({ page: 3, limit: 25, skip: 50 });
  });

  it.each([
    [{ page: '0' }],
    [{ page: 'abc' }],
    [{ limit: '1000' }],
    [{ page: '1.5' }],
  ])('rejects %o', (query) => {
    expect(() => run(query)).toThrow(BadRequestException);
  });
});

describe('paginate', () => {
  it('rounds total pages up', () => {
    const res = paginate(['a'], 21, { page: 1, limit: 10, skip: 0 });
    expect(res.meta.totalPages).toBe(3);
  });

  it('reports 0 pages for an empty result', () => {
    const res = paginate([], 0, { page: 1, limit: 10, skip: 0 });
    expect(res.meta.totalPages).toBe(0);
  });
});