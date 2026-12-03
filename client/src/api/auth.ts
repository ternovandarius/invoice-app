import { useMutation } from '@tanstack/react-query'
import { http } from '../lib/http'
import { queryClient } from '../lib/queryClient'
import { useAppDispatch } from '../store'
import { loggedIn, loggedOut, type User } from '../store/authSlice'

type AuthResponse = { accessToken: string; user: User }

export type LoginInput = { email: string; password: string }
export type RegisterInput = { name: string; email: string; password: string }

export const authApi = {
  login: (body: LoginInput) => http.post<AuthResponse>('/auth/login', body).then((r) => r.data),
  register: (body: RegisterInput) =>
    http.post<AuthResponse>('/auth/register', body).then((r) => r.data),
}

export function useLogin() {
  const dispatch = useAppDispatch()
  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => dispatch(loggedIn(data)),
  })
}

export function useRegister() {
  const dispatch = useAppDispatch()
  return useMutation({
    mutationFn: authApi.register,
    onSuccess: (data) => dispatch(loggedIn(data)),
  })
}

export function useLogout() {
  const dispatch = useAppDispatch()
  return () => {
    dispatch(loggedOut())
    queryClient.clear()
  }
}