import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { CurrentUser, type AuthUser } from '../auth/decorators.js';
import { Pagination, type PageParams } from '../common/pagination.js';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import {
  listInvoicesQuerySchema,
  type ListInvoicesQuery,
} from './dto/invoice.dto.js';
import { InvoicesService } from './invoices.service.js';

@Controller('invoices')
export class InvoicesController {
  constructor(private readonly invoices: InvoicesService) {}

  @Get()
  findAll(
    @CurrentUser() user: AuthUser,
    @Pagination() page: PageParams,
    @Query(new ZodValidationPipe(listInvoicesQuerySchema))
    query: ListInvoicesQuery,
  ) {
    return this.invoices.findAll(user.id, query, page);
  }

  @Get(':id')
  findOne(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.invoices.findOne(user.id, id);
  }
}