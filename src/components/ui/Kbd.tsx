import { Fragment } from 'react'
import { cn } from '../../lib/utils'

export function Kbd({ children, className }: { children: string; className?: string }) {
  return <kbd className={cn('kbd', className)}>{children}</kbd>
}

/** A key combination, e.g. <Keys keys={['Ctrl', 'K']} /> */
export function Keys({ keys, className }: { keys: string[]; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1', className)}>
      {keys.map((k, i) => (
        <Fragment key={`${k}-${i}`}>
          <Kbd>{k}</Kbd>
        </Fragment>
      ))}
    </span>
  )
}
