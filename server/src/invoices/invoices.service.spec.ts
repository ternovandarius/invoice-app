import { NotFoundException } from '@nestjs/common';
import type { PrismaService } from '../prisma/prisma.service.js';
import { InvoicesService } from './invoices.service.js';

// what the query schema produces when no sort is given
const defaults = { sort: 'dueDate', order: 'desc' } as const;

function setup() {
  const prisma = {
    invoice: {
      findMany: vi.fn().mockResolvedValue([]),
      count: vi.fn().mockResolvedValue(0),
      findFirst: vi.fn(),
    },
    // the service runs findMany + count in one transaction; for the mock
    // we just resolve the two promises it's given
    $transaction: vi.fn((ops: Promise<unknown>[]) => Promise.all(ops)),
  };
  const service = new InvoicesService(prisma as unknown as PrismaService);
  return { prisma, service };
}

describe('InvoicesService', () => {
  describe('findAll', () => {
    it('only queries the current user and applies skip/take', async () => {
      const { prisma, service } = setup();

      await service.findAll(7, defaults, { page: 3, limit: 10, skip: 20 });

      const args = prisma.invoice.findMany.mock.calls[0][0];
      expect(args.where).toEqual({
        userId: 7,
        paid: undefined,
        vendorName: undefined,
      });
      expect(args.skip).toBe(20);
      expect(args.take).toBe(10);
    });

    it('passes the paid filter through', async () => {
      const { prisma, service } = setup();

      await service.findAll(
        7,
        { ...defaults, paid: false },
        { page: 1, limit: 10, skip: 0 },
      );

      expect(prisma.invoice.count).toHaveBeenCalledWith({
        where: { userId: 7, paid: false, vendorName: undefined },
      });
    });

    it('searches vendor names case-insensitively', async () => {
      const { prisma, service } = setup();

      await service.findAll(
        7,
        { ...defaults, search: 'acme' },
        { page: 1, limit: 10, skip: 0 },
      );

      const args = prisma.invoice.findMany.mock.calls[0][0];
      expect(args.where.vendorName).toEqual({
        contains: 'acme',
        mode: 'insensitive',
      });
    });

    it('sorts by the requested column, with id as a tie-breaker', async () => {
      const { prisma, service } = setup();

      await service.findAll(
        7,
        { sort: 'amount', order: 'asc' },
        { page: 1, limit: 10, skip: 0 },
      );

      const args = prisma.invoice.findMany.mock.calls[0][0];
      expect(args.orderBy).toEqual([{ amount: 'asc' }, { id: 'asc' }]);
    });

    it('wraps the rows with pagination meta', async () => {
      const { prisma, service } = setup();
      prisma.invoice.findMany.mockResolvedValue([{ id: 1 }, { id: 2 }]);
      prisma.invoice.count.mockResolvedValue(23);

      const res = await service.findAll(7, defaults, {
        page: 1,
        limit: 10,
        skip: 0,
      });

      expect(res.data).toHaveLength(2);
      expect(res.meta).toEqual({
        page: 1,
        limit: 10,
        total: 23,
        totalPages: 3,
      });
    });
  });

  describe('findOne', () => {
    it('scopes the lookup to the owner', async () => {
      const { prisma, service } = setup();
      prisma.invoice.findFirst.mockResolvedValue({ id: 5 });

      await service.findOne(7, 5);

      expect(prisma.invoice.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: 5, userId: 7 } }),
      );
    });

    it("404s for a missing invoice or someone else's", async () => {
      const { prisma, service } = setup();
      prisma.invoice.findFirst.mockResolvedValue(null);

      await expect(service.findOne(7, 999)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });
});