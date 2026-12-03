import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { loggedOut } from './authSlice'

export type PaidFilter = 'all' | 'paid' | 'unpaid'
export type SortColumn = 'createdAt' | 'dueDate' | 'amount'
export type SortState = { column: SortColumn; order: 'asc' | 'desc' }

// UI state for the invoices screen. The invoice data itself lives in the
// React Query cache, not here.
type InvoicesUiState = {
  page: number
  filter: PaidFilter
  search: string
  sort: SortState
  selectedId: number | null
}

const initialState: InvoicesUiState = {
  page: 1,
  filter: 'all',
  search: '',
  sort: { column: 'dueDate', order: 'desc' },
  selectedId: null,
}

const invoicesSlice = createSlice({
  name: 'invoices',
  initialState,
  reducers: {
    pageChanged(state, action: PayloadAction<number>) {
      state.page = action.payload
    },
    // anything that changes which rows match goes back to page 1
    filterChanged(state, action: PayloadAction<PaidFilter>) {
      state.filter = action.payload
      state.page = 1
    },
    searchChanged(state, action: PayloadAction<string>) {
      state.search = action.payload
      state.page = 1
    },
    sortChanged(state, action: PayloadAction<SortState>) {
      state.sort = action.payload
      state.page = 1
    },
    invoiceOpened(state, action: PayloadAction<number>) {
      state.selectedId = action.payload
    },
    invoiceClosed(state) {
      state.selectedId = null
    },
  },
  extraReducers: (builder) => {
    builder.addCase(loggedOut, () => initialState)
  },
})

export const {
  pageChanged,
  filterChanged,
  searchChanged,
  sortChanged,
  invoiceOpened,
  invoiceClosed,
} = invoicesSlice.actions
export default invoicesSlice.reducer