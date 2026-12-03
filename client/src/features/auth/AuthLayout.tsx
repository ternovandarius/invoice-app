import type { ReactNode } from 'react'
import { Logo } from '../../components/Logo'
import { ThemeToggle } from '../../components/ThemeToggle'

type Props = {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}

export function AuthLayout({ title, subtitle, children, footer }: Props) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-brand-100 via-brand-200 to-brand-300 px-4 py-12 dark:from-brand-950 dark:via-brand-950 dark:to-brand-900">
      <ThemeToggle className="absolute top-4 right-4" />
      <Logo className="mb-8 w-48" />
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-sm sm:p-8 dark:bg-stone-900">
        <h1 className="text-xl font-semibold text-stone-900 dark:text-stone-100">{title}</h1>
        <p className="mt-1 mb-6 text-sm text-stone-500 dark:text-stone-400">{subtitle}</p>
        {children}
      </div>
      <p className="mt-6 text-sm text-stone-600 dark:text-stone-400">{footer}</p>
    </div>
  )
}