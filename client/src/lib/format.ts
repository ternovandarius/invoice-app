const money = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export const formatMoney = (amount: string) => `$ ${money.format(Number(amount))}`

const shortDate = new Intl.DateTimeFormat('en-US', {
  month: '2-digit',
  day: '2-digit',
  year: '2-digit',
  timeZone: 'UTC',
})
const fullDate = new Intl.DateTimeFormat('en-US', {
  month: '2-digit',
  day: '2-digit',
  year: 'numeric',
  timeZone: 'UTC',
})
const longDate = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

export const formatShortDate = (iso: string) => shortDate.format(new Date(iso))
export const formatDueDate = (iso: string) => fullDate.format(new Date(iso))
export const formatDate = (iso: string) => longDate.format(new Date(iso))

export type InvoiceStatus = 'paid' | 'overdue' | 'open'

export function invoiceStatus(inv: { dueDate: string; paid: boolean }): InvoiceStatus {
  if (inv.paid) return 'paid'
  const today = new Date().toISOString().slice(0, 10)
  return inv.dueDate.slice(0, 10) < today ? 'overdue' : 'open'
}