import axios from 'axios'
import { store } from '../store'
import { loggedOut } from '../store/authSlice'
import { toApiError } from './apiError'
import { queryClient } from './queryClient'

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  timeout: 10_000,
})

http.interceptors.request.use((config) => {
  const token = store.getState().auth.token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

http.interceptors.response.use(
  (res) => res,
  (err) => {
    const error = toApiError(err)

    const hadToken = !!err.config?.headers?.Authorization
    if (error.status === 401 && hadToken) {
      store.dispatch(loggedOut())
      queryClient.clear()
    }

    return Promise.reject(error)
  },
)