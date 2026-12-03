import { useState } from 'react'
import type { RowSelectionState } from '@tanstack/react-table'
import { PAGE_SIZE, useInvoices } from '../../api/invoices'
import { ErrorState } from '../../components/ui/ErrorState'
import { useAppDispatch, useAppSelector } from '../../store'
import {
  filterChanged,
  invoiceOpened,
  pageChanged,
  sortChanged,
  type PaidFilter,
} from '../../store/invoicesSlice'
import { InvoiceTable, InvoiceTableSkeleton } from './InvoiceTable'
import { Pagination } from './Pagination'

const filters: { value: PaidFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'unpaid', label: 'Open' },
  { value: 'paid', label: 'Paid' },
]

export function InvoiceList() {
  const dispatch = useAppDispatch()
  const { page, filter, search, sort } = useAppSelector((s) => s.invoices)
  const { data, isPending, isError, error, isFetching, isPlaceholderData, refetch } = useInvoices({
    page,
    filter,
    search,
    sort,
  })

  const [selection, setSelection] = useState<RowSelectionState>({})
  const selectedCount = Object.keys(selection).length

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div role="tablist" aria-label="Filter by status" className="inline-flex rounded-full bg-stone-100 p-1 dark:bg-stone-800">
          {filters.map((f) => (
            <button
              key={f.value}
              role="tab"
              aria-selected={filter === f.value}
              onClick={() => dispatch(filterChanged(f.value))}
              className={`rounded-full px-4 py-1 text-sm transition ${
                filter === f.value
                  ? 'bg-white font-medium text-stone-900 shadow-xs dark:bg-stone-700 dark:text-stone-100'
                  : 'text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        {search && (
          <p className="text-sm text-stone-500 dark:text-stone-400">
            Payees matching <span className="font-medium text-stone-800 dark:text-stone-200">“{search}”</span>
          </p>
        )}
        <div className="ml-auto flex items-center gap-4 text-sm text-stone-500 dark:text-stone-400">
          {isFetching && !isPending && <span>Updating…</span>}
          {selectedCount > 0 && (
            <span>
              {selectedCount} selected{' '}
              <button onClick={() => setSelection({})} className="ml-1 text-brand-600 hover:underline dark:text-brand-300">
                Clear
              </button>
            </span>
          )}
        </div>
      </div>

      <div className="overflow-hidden border border-stone-100 dark:border-stone-800">
        {isPending ? (
          <InvoiceTableSkeleton />
        ) : isError ? (
          <ErrorState title="Couldn't load invoices" message={error.message} onRetry={() => refetch()} />
        ) : data.data.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="font-medium text-stone-900 dark:text-stone-100">No invoices</p>
            <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
              {search
                ? `Nothing matches “${search}”.`
                : filter === 'all'
                  ? "You don't have any invoices yet."
                  : `No ${filter === 'paid' ? 'paid' : 'open'} invoices.`}
            </p>
          </div>
        ) : (
          <InvoiceTable
            invoices={data.data}
            sort={sort}
            onSortChange={(s) => dispatch(sortChanged(s))}
            selection={selection}
            onSelectionChange={setSelection}
            onRowClick={(id) => dispatch(invoiceOpened(id))}
            dimmed={isPlaceholderData}
          />
        )}
      </div>

      {data && data.meta.total > 0 && (
        <Pagination
          page={data.meta.page}
          pageSize={PAGE_SIZE}
          total={data.meta.total}
          totalPages={data.meta.totalPages}
          onChange={(p) => dispatch(pageChanged(p))}
        />
      )}
    </div>
  )
}