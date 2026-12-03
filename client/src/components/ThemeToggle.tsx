import { useAppDispatch, useAppSelector } from '../store'
import { themeToggled } from '../store/themeSlice'
import { MoonIcon, SunIcon } from './icons'

export function ThemeToggle({ className = '' }: { className?: string }) {
  const dark = useAppSelector((s) => s.theme.mode === 'dark')
  const dispatch = useAppDispatch()

  return (
    <button
      type="button"
      onClick={() => dispatch(themeToggled())}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Light mode' : 'Dark mode'}
      className={`rounded-md p-1.5 text-stone-700 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800 ${className}`}
    >
      {dark ? <SunIcon /> : <MoonIcon />}
    </button>
  )
}
