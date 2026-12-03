import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { MenuIcon } from './icons'
import { Logo } from './Logo'
import { ThemeToggle } from './ThemeToggle'
import { UserMenu } from './UserMenu'

type Props = {
  title: string
  toolbar?: ReactNode
  children: ReactNode
}

export function AppLayout({ title, toolbar, children }: Props) {
  const [sidebarOpen, setSidebarOpen] = useState(true)

  return (
    <div className="flex min-h-screen bg-gradient-to-b from-brand-100 via-brand-200 to-brand-300 dark:from-brand-950 dark:via-brand-950 dark:to-brand-900">
      {sidebarOpen && (
        <aside className="hidden w-[235px] shrink-0 px-6 py-9 md:block">
          <Logo />
          <p className="mt-8 mb-5 text-[15px] text-stone-500 dark:text-stone-400">Menu</p>
          <nav>
            <Link
              to="/invoices"
              aria-current="page"
              className="block rounded-md bg-white/50 px-3 py-2 text-[15px] font-semibold text-stone-900 dark:bg-white/10 dark:text-stone-100"
            >
              Invoices
            </Link>
          </nav>
        </aside>
      )}

      <div
        className={`flex min-w-0 flex-1 flex-col bg-white md:my-2 md:mr-2 md:rounded-3xl dark:bg-stone-900 ${
          sidebarOpen ? '' : 'md:ml-2'
        }`}
      >
        <header className="flex h-[88px] shrink-0 items-center gap-4 border-b border-stone-100 px-6 lg:px-14 dark:border-stone-800">
          <button
            type="button"
            onClick={() => setSidebarOpen((o) => !o)}
            aria-label={sidebarOpen ? 'Hide menu' : 'Show menu'}
            className="hidden rounded-md bg-stone-100 p-1.5 text-stone-600 hover:bg-stone-200 md:block dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700"
          >
            <MenuIcon className="size-[18px]" />
          </button>

          <h1 className="text-[15px] text-stone-700 dark:text-stone-200">{title}</h1>

          <div className="ml-auto flex items-center gap-4 sm:gap-5">
            {toolbar}
            <ThemeToggle />
            <UserMenu />
          </div>
        </header>

        <main className="flex-1 px-4 py-9 sm:px-6 lg:px-14">{children}</main>
      </div>
    </div>
  )
}
