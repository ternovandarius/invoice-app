import { Button } from './Button'

type Props = {
  title?: string
  message: string
  onRetry?: () => void
}

export function ErrorState({ title = "Couldn't load this", message, onRetry }: Props) {
  return (
    <div role="alert" className="flex flex-col items-center px-6 py-12 text-center">
      <div className="mb-3 flex size-10 items-center justify-center rounded-full bg-red-50 text-lg font-semibold text-red-600 dark:bg-red-500/15 dark:text-red-400">
        !
      </div>
      <p className="font-medium text-stone-900 dark:text-stone-100">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-stone-500 dark:text-stone-400">{message}</p>
      {onRetry && (
        <Button variant="secondary" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}

export function Alert({ children }: { children: React.ReactNode }) {
  return (
    <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
      {children}
    </div>
  )
}