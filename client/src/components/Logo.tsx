export function Logo({ className = '' }: { className?: string }) {
  return (
    <div
      className={`flex h-[60px] items-center justify-center rounded-lg bg-white text-xl font-bold tracking-wide text-stone-500 shadow-sm dark:bg-stone-900 dark:text-stone-400 ${className}`}
    >
      LOGO
    </div>
  )
}
