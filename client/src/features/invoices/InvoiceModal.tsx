import { useEffect, useRef, type ReactNode } from 'react'
import { useInvoice } from '../../api/invoices'
import { CloseIcon } from '../../components/icons'
import { ErrorState } from '../../components/ui/ErrorState'
import { formatDate, formatMoney } from '../../lib/format'
import { useAppDispatch, useAppSelector } from '../../store'
import { invoiceClosed } from '../../store/invoicesSlice'
import { StatusBadge } from './StatusBadge'

export function InvoiceModal() {
  const id = useAppSelector((s) => s.invoices.selectedId)
  const dispatch = useAppDispatch()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const { data: invoice, isPending, isError, error, refetch } = useInvoice(id)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (id !== null && !dialog.open) dialog.showModal()
    if (id === null && dialog.open) dialog.close()
  }, [id])

  const close = () => dispatch(invoiceClosed())

  return (
    <dialog
      ref={dialogRef}
      onClose={close}
      onClick={(e) => {
        if (e.target === dialogRef.current) close()
      }}
      aria-labelledby="invoice-title"
      className="m-auto w-[calc(100%-2rem)] max-w-lg overflow-hidden rounded-2xl bg-white p-0 shadow-xl backdrop:bg-brand-700/30 backdrop:backdrop-blur-[2px] dark:bg-stone-900 dark:backdrop:bg-black/50"
    >
      {id !== null && (
        <>
          <div className="flex items-start justify-between gap-4 bg-brand-400 px-6 py-5 text-white dark:bg-brand-800">
            <div>
              <p className="text-xs font-medium text-white/80">Invoice #{String(id).padStart(4, '0')}</p>
              <h2 id="invoice-title" className="mt-1 text-lg font-semibold">
                {invoice?.vendorName ?? 'Loading…'}
              </h2>
            </div>
            <button
              onClick={close}
              aria-label="Close"
              className="-mr-1 rounded-md p-1 text-white/80 hover:bg-white/15 hover:text-white"
            >
              <CloseIcon />
            </button>
          </div>

          <div className="px-6 py-5">
            {isPending ? (
              <div className="animate-pulse space-y-3 py-1">
                <div className="h-8 w-36 rounded bg-stone-200 dark:bg-stone-700" />
                <div className="h-28 rounded bg-stone-100 dark:bg-stone-800" />
              </div>
            ) : isError ? (
              <ErrorState message={error.message} onRetry={() => refetch()} />
            ) : (
              <>
                <div className="flex items-baseline justify-between">
                  <span className="text-3xl font-semibold tracking-tight text-stone-900 tabular-nums dark:text-stone-100">
                    {formatMoney(invoice.amount)}
                  </span>
                  <StatusBadge invoice={invoice} />
                </div>

                <dl className="mt-5 divide-y divide-stone-100 border-y border-stone-100 text-sm dark:divide-stone-800 dark:border-stone-800">
                  <Row label="Payee">{invoice.vendorName}</Row>
                  <Row label="Date">{formatDate(invoice.createdAt)}</Row>
                  <Row label="Due date">{formatDate(invoice.dueDate)}</Row>
                  <Row label="Last updated">{formatDate(invoice.updatedAt)}</Row>
                </dl>

                <div className="mt-5">
                  <p className="text-xs font-semibold tracking-wide text-stone-500 uppercase dark:text-stone-400">Description</p>
                  <p className="mt-1.5 text-sm text-stone-700 dark:text-stone-300">
                    {invoice.description || <span className="text-stone-400 dark:text-stone-500">No description</span>}
                  </p>
                </div>
              </>
            )}
          </div>
        </>
      )}
    </dialog>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-2.5">
      <dt className="text-stone-500 dark:text-stone-400">{label}</dt>
      <dd className="text-right font-medium text-stone-800 dark:text-stone-200">{children}</dd>
    </div>
  )
}