import { useEffect, useRef, useState } from 'react'
import { useLogout } from '../api/auth'
import { useAppSelector } from '../store'

export function UserMenu() {
  const user = useAppSelector((s) => s.auth.user)
  const logout = useLogout()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const initials = user?.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Account menu"
        aria-expanded={open}
        className="flex size-10 items-center justify-center rounded-full bg-stone-900 text-sm font-semibold text-white ring-brand-300 ring-offset-2 hover:ring-2 dark:bg-brand-500 dark:ring-offset-stone-900"
      >
        {initials}
      </button>

      {open && (
        <div className="absolute right-0 z-10 mt-2 w-56 rounded-lg border border-stone-200 bg-white py-1 shadow-lg dark:border-stone-700 dark:bg-stone-800">
          <div className="border-b border-stone-100 px-4 py-3 dark:border-stone-700">
            <p className="text-sm font-medium text-stone-900 dark:text-stone-100">{user?.name}</p>
            <p className="truncate text-xs text-stone-500 dark:text-stone-400">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="block w-full px-4 py-2 text-left text-sm text-stone-700 hover:bg-brand-50 dark:text-stone-200 dark:hover:bg-stone-700"
          >
            Log out
          </button>
        </div>
      )}
    </div>
  )
}