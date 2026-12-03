import { AppLayout } from '../../components/AppLayout'
import { InvoiceList } from './InvoiceList'
import { InvoiceModal } from './InvoiceModal'
import { SearchBox } from './SearchBox'

export default function InvoicesPage() {
  return (
    <AppLayout title="Invoices" toolbar={<SearchBox />}>
      <InvoiceList />
      <InvoiceModal />
    </AppLayout>
  )
}