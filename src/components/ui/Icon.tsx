import type { LucideIcon, LucideProps } from 'lucide-react'

/**
 * Lucide icon with our house style: 1.75px stroke, rounded joins, decorative by default.
 * Scales with the accessibility text size (--ts) so icons keep pace with labels.
 */
export function Icon({ as: Cmp, size = 20, style, ...rest }: { as: LucideIcon } & LucideProps) {
  const px = typeof size === 'number' ? `${size}px` : size
  return (
    <Cmp
      size={size}
      strokeWidth={1.75}
      aria-hidden={rest['aria-label'] ? undefined : true}
      style={{ width: `calc(${px} * var(--ts, 1))`, height: `calc(${px} * var(--ts, 1))`, flexShrink: 0, ...style }}
      {...rest}
    />
  )
}
