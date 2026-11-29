import { cn } from '../../lib/utils'

/** "Synergy" in Outfit 700 with the last "y" in accent. */
export function Wordmark({ className, size = 22 }: { className?: string; size?: number }) {
  return (
    <span
      className={cn('font-display font-bold leading-none tracking-[-0.02em] text-ink', className)}
      style={{ fontSize: size }}
    >
      Synerg<span className="text-accent-text">y</span>
    </span>
  )
}

/** Compact mark for the rail. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex size-11 items-center justify-center rounded-[14px] bg-ink font-display text-[21px] font-bold leading-none tracking-[-0.04em] text-bg',
        className,
      )}
    >
      S<span className="text-accent">y</span>
    </span>
  )
}
