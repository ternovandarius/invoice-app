import { useEffect, useRef, type ChangeEventHandler } from 'react'

type Props = {
  label: string
  checked: boolean
  indeterminate?: boolean
  onChange: ChangeEventHandler<HTMLInputElement>
  onHeader?: boolean
}

export function Checkbox({ label, checked, indeterminate = false, onChange, onHeader }: Props) {
  const ref = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate
  }, [indeterminate])

  return (
    <input
      ref={ref}
      type="checkbox"
      aria-label={label}
      checked={checked}
      onChange={onChange}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
      className={`size-3.5 cursor-pointer rounded-sm ${onHeader ? 'accent-white' : 'accent-brand-500'}`}
    />
  )
}