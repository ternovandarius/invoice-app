import { configureStore } from '@reduxjs/toolkit'
import { useDispatch, useSelector } from 'react-redux'
import authReducer, { persistAuth } from './authSlice'
import invoicesReducer from './invoicesSlice'
import themeReducer, { applyTheme, persistTheme } from './themeSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    invoices: invoicesReducer,
    theme: themeReducer,
  },
})

let lastAuth = store.getState().auth
let lastTheme = store.getState().theme.mode
applyTheme(lastTheme)

store.subscribe(() => {
  const { auth, theme } = store.getState()
  if (auth !== lastAuth) {
    lastAuth = auth
    persistAuth(auth)
  }
  if (theme.mode !== lastTheme) {
    lastTheme = theme.mode
    applyTheme(lastTheme)
    persistTheme(lastTheme)
  }
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
