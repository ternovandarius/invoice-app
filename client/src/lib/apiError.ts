import { isAxiosError } from 'axios'

export type FieldError = { field: string; message: string }

export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors: FieldError[]

  constructor(message: string, status: number, fieldErrors: FieldError[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }

  get isRetryable() {
    return this.status === 0 || this.status >= 500
  }
}

export function toApiError(err: unknown): ApiError {
  if (err instanceof ApiError) return err

  if (isAxiosError(err)) {
    if (err.code === 'ECONNABORTED') {
      return new ApiError('The server took too long to respond. Please try again.', 0)
    }
    if (!err.response) {
      return new ApiError("Can't reach the server. Check your connection and try again.", 0)
    }

    const { status, data } = err.response
    if (status >= 500) {
      return new ApiError('Something went wrong on our side. Please try again in a moment.', status)
    }
    return new ApiError(data?.message ?? err.message, status, data?.errors ?? [])
  }

  return new ApiError(err instanceof Error ? err.message : 'Unexpected error', 0)
}