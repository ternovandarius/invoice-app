import type { ReactNode } from 'react'
import { ChevronRightIcon } from '../../components/icons'

type Props = {
  page: number
  pageSize: number
  total: number
  totalPages: number
  onChange: (page: number) => void
}

export function Pagination({ page, pageSize, total, totalPages, onChange }: Props) {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)

  return (
    <nav aria-label="Pagination" className="mt-5 flex items-center justify-between gap-4 text-sm">
      <p className="text-stone-500 dark:text-stone-400">
        {from}–{to} of {total}
      </p>
      <div className="flex items-center gap-1">
        <PageButton label="Previous page" disabled={page <= 1} onClick={() => onChange(page - 1)}>
          <ChevronRightIcon className="size-4 rotate-180" />
        </PageButton>
        {pageList(page, totalPages).map((p, i) =>
          p === null ? (
            <span key={`gap-${i}`} className="w-6 text-center text-stone-400 dark:text-stone-500">
              …
            </span>
          ) : (
            <PageButton key={p} label={`Page ${p}`} current={p === page} onClick={() => onChange(p)}>
              {p}
            </PageButton>
          ),
        )}
        <PageButton label="Next page" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
          <ChevronRightIcon className="size-4" />
        </PageButton>
      </div>
    </nav>
  )
}

function pageList(page: number, totalPages: number): (number | null)[] {
  const pages: (number | null)[] = []
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - page) <= 2) pages.push(p)
    else if (pages.at(-1) !== null) pages.push(null)
  }
  return pages
}

type PageButtonProps = {
  label: string
  current?: boolean
  disabled?: boolean
  onClick: () => void
  children: ReactNode
}

function PageButton({ label, current, disabled, onClick, children }: PageButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-current={current ? 'page' : undefined}
      disabled={disabled}
      onClick={onClick}
      className={`flex size-8 items-center justify-center rounded-md transition ${
        current
          ? 'bg-brand-400 font-medium text-white dark:bg-brand-600'
          : 'text-stone-600 hover:bg-brand-50 disabled:text-stone-300 disabled:hover:bg-transparent dark:text-stone-300 dark:hover:bg-stone-800 dark:disabled:text-stone-600'
      }`}
    >
      {children}
    </button>
  )
}