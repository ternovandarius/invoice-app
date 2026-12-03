import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { http } from '../lib/http'
import type { PaidFilter, SortState } from '../store/invoicesSlice'

export type InvoiceSummary = {
  id: number
  vendorName: string
  description: string | null
  amount: string // decimal arrives as a string so no cents are lost
  dueDate: string
  paid: boolean
  createdAt: string
}

export type Invoice = InvoiceSummary & { updatedAt: string }

export type Paginated<T> = {
  data: T[]
  meta: { page: number; limit: number; total: number; totalPages: number }
}

export type InvoiceListParams = {
  page: number
  filter: PaidFilter
  search: string
  sort: SortState
}

export const PAGE_SIZE = 10

export const invoicesApi = {
  list: ({ page, filter, search, sort }: InvoiceListParams) =>
    http
      .get<Paginated<InvoiceSummary>>('/invoices', {
        params: {
          page,
          limit: PAGE_SIZE,
          paid: filter === 'all' ? undefined : filter === 'paid',
          search: search || undefined,
          sort: sort.column,
          order: sort.order,
        },
      })
      .then((r) => r.data),

  get: (id: number) => http.get<Invoice>(`/invoices/${id}`).then((r) => r.data),
}

export function useInvoices(params: InvoiceListParams) {
  return useQuery({
    queryKey: ['invoices', params],
    queryFn: () => invoicesApi.list(params),
    placeholderData: keepPreviousData,
  })
}

export function useInvoice(id: number | null) {
  return useQuery({
    queryKey: ['invoice', id],
    queryFn: () => invoicesApi.get(id!),
    enabled: id !== null,
  })
}