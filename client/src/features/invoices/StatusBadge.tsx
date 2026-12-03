import { invoiceStatus } from '../../lib/format'

const styles = {
  paid: 'text-brand-500 dark:text-brand-300',
  open: 'text-brand-600 dark:text-brand-200',
  overdue: 'text-rose-600 dark:text-rose-400',
}

const labels = { paid: 'Paid', open: 'Open', overdue: 'Overdue' }

export function StatusBadge({ invoice }: { invoice: { dueDate: string; paid: boolean } }) {
  const status = invoiceStatus(invoice)
  return <span className={`text-sm ${styles[status]}`}>{labels[status]}</span>
}