import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  type RowSelectionState,
  type SortingState,
} from '@tanstack/react-table'
import type { InvoiceSummary } from '../../api/invoices'
import { SortIcon } from '../../components/icons'
import { formatDueDate, formatMoney, formatShortDate } from '../../lib/format'
import type { SortColumn, SortState } from '../../store/invoicesSlice'
import { Checkbox } from './Checkbox'
import { StatusBadge } from './StatusBadge'

const col = createColumnHelper<InvoiceSummary>()

const columns = [
  col.accessor('createdAt', {
    header: ({ table }) => (
      <span className="flex items-center gap-3">
        <Checkbox
          label="Select all on this page"
          checked={table.getIsAllRowsSelected()}
          indeterminate={table.getIsSomeRowsSelected()}
          onChange={table.getToggleAllRowsSelectedHandler()}
          onHeader
        />
        Date
      </span>
    ),
    cell: ({ row, getValue }) => (
      <span className="flex items-center gap-3">
        <Checkbox
          label={`Select invoice from ${row.original.vendorName}`}
          checked={row.getIsSelected()}
          onChange={row.getToggleSelectedHandler()}
        />
        {formatShortDate(getValue())}
      </span>
    ),
  }),
  col.accessor('vendorName', { header: 'Payee', enableSorting: false }),
  col.accessor('description', {
    header: 'Description',
    enableSorting: false,
    cell: (c) => (
      <span className="block max-w-[260px] truncate" title={c.getValue() ?? undefined}>
        {c.getValue() ?? '—'}
      </span>
    ),
  }),
  col.accessor('dueDate', { header: 'Due Date', cell: (c) => formatDueDate(c.getValue()) }),
  col.accessor('amount', {
    header: 'Amount',
    cell: (c) => <span className="italic tabular-nums">{formatMoney(c.getValue())}</span>,
  }),
  col.display({
    id: 'status',
    header: 'Status',
    cell: (c) => <StatusBadge invoice={c.row.original} />,
  }),
]

type Props = {
  invoices: InvoiceSummary[]
  sort: SortState
  onSortChange: (sort: SortState) => void
  selection: RowSelectionState
  onSelectionChange: (selection: RowSelectionState) => void
  onRowClick: (id: number) => void
  dimmed?: boolean
}

export function InvoiceTable({
  invoices,
  sort,
  onSortChange,
  selection,
  onSelectionChange,
  onRowClick,
  dimmed,
}: Props) {
  const sorting: SortingState = [{ id: sort.column, desc: sort.order === 'desc' }]

  // eslint-disable-next-line react/incompatible-library
  const table = useReactTable({
    data: invoices,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => String(row.id),
    manualPagination: true,
    manualSorting: true,
    enableSortingRemoval: false,
    state: { sorting, rowSelection: selection },
    onSortingChange: (updater) => {
      const [next] = typeof updater === 'function' ? updater(sorting) : updater
      if (next) onSortChange({ column: next.id as SortColumn, order: next.desc ? 'desc' : 'asc' })
    },
    onRowSelectionChange: (updater) =>
      onSelectionChange(typeof updater === 'function' ? updater(selection) : updater),
  })

  return (
    <div className="overflow-x-auto">
      <table className={`w-full border-collapse text-sm transition-opacity ${dimmed ? 'opacity-60' : ''}`}>
        <thead>
          {table.getHeaderGroups().map((hg) => (
            <tr key={hg.id} className="bg-brand-400 text-white dark:bg-brand-800">
              {hg.headers.map((h) => {
                const sortable = h.column.getCanSort()
                const direction = h.column.getIsSorted()
                const content = flexRender(h.column.columnDef.header, h.getContext())
                return (
                  <th
                    key={h.id}
                    aria-sort={direction ? (direction === 'asc' ? 'ascending' : 'descending') : undefined}
                    className="h-12 border-r border-white/25 px-4 text-left font-semibold whitespace-nowrap last:border-r-0"
                  >
                    {sortable ? (
                      <div className="flex items-center justify-between gap-2">
                        {content}
                        <button
                          type="button"
                          onClick={h.column.getToggleSortingHandler()}
                          aria-label={`Sort by ${h.column.id}`}
                          className="rounded p-0.5 hover:bg-white/15"
                        >
                          <SortIcon sorted={direction} className="size-3.5" />
                        </button>
                      </div>
                    ) : (
                      content
                    )}
                  </th>
                )
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr
              key={row.id}
              data-testid="invoice-row"
              tabIndex={0}
              onClick={() => onRowClick(row.original.id)}
              onKeyDown={(e) => {
                if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault()
                  onRowClick(row.original.id)
                }
              }}
              className={`cursor-pointer border-b border-stone-100 whitespace-nowrap text-stone-700 hover:bg-brand-50 focus:bg-brand-50 focus:outline-none dark:border-stone-800 dark:text-stone-300 dark:hover:bg-brand-500/10 dark:focus:bg-brand-500/10 ${
                row.getIsSelected() ? 'bg-brand-50/70 dark:bg-brand-500/15' : ''
              }`}
            >
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id} className="h-[49px] border-r border-stone-100 px-4 last:border-r-0 dark:border-stone-800">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function InvoiceTableSkeleton() {
  return (
    <div aria-label="Loading invoices">
      <div className="h-12 bg-brand-400 dark:bg-brand-800" />
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="flex h-[49px] animate-pulse items-center gap-8 border-b border-stone-100 px-4 dark:border-stone-800">
          <div className="h-3 w-20 rounded bg-stone-200 dark:bg-stone-700" />
          <div className="h-3 w-28 rounded bg-stone-200 dark:bg-stone-700" />
          <div className="h-3 flex-1 rounded bg-stone-100 dark:bg-stone-800" />
          <div className="h-3 w-20 rounded bg-stone-200 dark:bg-stone-700" />
          <div className="h-3 w-16 rounded bg-stone-200 dark:bg-stone-700" />
          <div className="h-3 w-12 rounded bg-stone-200 dark:bg-stone-700" />
        </div>
      ))}
    </div>
  )
}