import type { LucideIcon } from 'lucide-react'
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { cn } from '../../lib/utils'
import { Icon } from './Icon'
import { Tooltip } from './Tooltip'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-filled'
export type ButtonSize = 'sm' | 'md' | 'lg'

export function buttonClass(variant: ButtonVariant = 'secondary', size: ButtonSize = 'md', extra?: string) {
  return cn('btn', `btn-${variant}`, size !== 'md' && `btn-${size}`, extra)
}

interface CommonProps {
  variant?: ButtonVariant
  size?: ButtonSize
  icon?: LucideIcon
  iconRight?: LucideIcon
  children?: ReactNode
}

export type ButtonProps = CommonProps & ButtonHTMLAttributes<HTMLButtonElement>

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', size = 'md', icon, iconRight, className, children, type = 'button', ...rest },
  ref,
) {
  const iconSize = size === 'sm' ? 16 : 18
  return (
    <button ref={ref} type={type} className={buttonClass(variant, size, className)} {...rest}>
      {icon && <Icon as={icon} size={iconSize} />}
      {children}
      {iconRight && <Icon as={iconRight} size={iconSize} />}
    </button>
  )
})

/** A router link that looks like a button. */
export function ButtonLink({
  variant = 'secondary',
  size = 'md',
  icon,
  iconRight,
  className,
  children,
  ...rest
}: CommonProps & LinkProps) {
  const iconSize = size === 'sm' ? 16 : 18
  return (
    <Link className={buttonClass(variant, size, className)} {...rest}>
      {icon && <Icon as={icon} size={iconSize} />}
      {children}
      {iconRight && <Icon as={iconRight} size={iconSize} />}
    </Link>
  )
}

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label'> {
  /** Required: icon buttons always need an accessible name. */
  label: string
  icon: LucideIcon
  variant?: ButtonVariant
  size?: ButtonSize
  shortcut?: string[]
  tooltip?: boolean
  tooltipSide?: 'top' | 'bottom' | 'left' | 'right'
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, icon, variant = 'ghost', size = 'md', shortcut, tooltip = true, tooltipSide = 'bottom', className, type = 'button', children, ...rest },
  ref,
) {
  const btn = (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      className={buttonClass(variant, size, cn('btn-icon relative', className))}
      {...rest}
    >
      <Icon as={icon} size={size === 'sm' ? 18 : 20} />
      {children}
    </button>
  )
  if (!tooltip) return btn
  return (
    <Tooltip label={label} shortcut={shortcut} side={tooltipSide}>
      {btn}
    </Tooltip>
  )
})
