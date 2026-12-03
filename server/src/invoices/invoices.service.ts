import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { paginate, type PageParams } from '../common/pagination.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { ListInvoicesQuery } from './dto/invoice.dto.js';

const listFields = {
  id: true,
  vendorName: true,
  description: true,
  amount: true,
  dueDate: true,
  paid: true,
  createdAt: true,
} satisfies Prisma.InvoiceSelect;

@Injectable()
export class InvoicesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: number, query: ListInvoicesQuery, page: PageParams) {
    const where: Prisma.InvoiceWhereInput = {
      userId,
      paid: query.paid,
      vendorName: query.search
        ? { contains: query.search, mode: 'insensitive' }
        : undefined,
    };

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.invoice.findMany({
        where,
        select: listFields,
        // id as a tie-breaker keeps the order stable across pages
        orderBy: [{ [query.sort]: query.order }, { id: query.order }],
        skip: page.skip,
        take: page.limit,
      }),
      this.prisma.invoice.count({ where }),
    ]);

    return paginate(rows, total, page);
  }

  async findOne(userId: number, id: number) {
    const invoice = await this.prisma.invoice.findFirst({
      where: { id, userId },
      omit: { userId: true },
    });
    if (!invoice) throw new NotFoundException(`Invoice ${id} not found`);
    return invoice;
  }
}