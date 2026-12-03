import { useEffect, useState } from 'react'
import { SearchIcon } from '../../components/icons'
import { useAppDispatch, useAppSelector } from '../../store'
import { searchChanged } from '../../store/invoicesSlice'

export function SearchBox() {
  const dispatch = useAppDispatch()
  const search = useAppSelector((s) => s.invoices.search)
  const [text, setText] = useState(search)

  useEffect(() => {
    if (text.trim() === search) return
    const t = setTimeout(() => dispatch(searchChanged(text.trim())), 300)
    return () => clearTimeout(t)
  }, [text, search, dispatch])

  return (
    <label className="relative hidden lg:block">
      <span className="sr-only">Search invoices by payee</span>
      <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-stone-400" />
      <input
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Search"
        className="h-10 w-[340px] rounded-full bg-stone-100 pr-4 pl-9 text-sm outline-none placeholder:text-stone-400 focus:ring-2 focus:ring-brand-200 xl:w-[350px] dark:bg-stone-800 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:ring-brand-500/40"
      />
    </label>
  )
}