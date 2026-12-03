import { z } from 'zod';

export const listInvoicesQuerySchema = z.object({
  paid: z
    .enum(['true', 'false'], { error: 'paid must be true or false' })
    .transform((v) => v === 'true')
    .optional(),
  search: z.string().trim().max(100).optional(),
  sort: z.enum(['dueDate', 'amount', 'createdAt']).default('dueDate'),
  order: z.enum(['asc', 'desc']).default('desc'),
});

export type ListInvoicesQuery = z.infer<typeof listInvoicesQuerySchema>;