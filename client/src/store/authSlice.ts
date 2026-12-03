import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export type User = { id: number; email: string; name: string }

type AuthState = {
  token: string | null
  user: User | null
}

const STORAGE_KEY = 'invoices.auth'

function loadInitialState(): AuthState {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    if (saved?.token && saved?.user) return saved
  } catch {
    // ignore
  }
  return { token: null, user: null }
}

export function persistAuth(state: AuthState) {
  if (state.token) localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  else localStorage.removeItem(STORAGE_KEY)
}

const authSlice = createSlice({
  name: 'auth',
  initialState: loadInitialState,
  reducers: {
    loggedIn(state, action: PayloadAction<{ accessToken: string; user: User }>) {
      state.token = action.payload.accessToken
      state.user = action.payload.user
    },
    loggedOut(state) {
      state.token = null
      state.user = null
    },
  },
})

export const { loggedIn, loggedOut } = authSlice.actions
export default authSlice.reducer