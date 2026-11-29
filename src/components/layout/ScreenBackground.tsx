import { cn } from '../../lib/utils'
import { Art } from './Art'

interface Props {
  variant?: 'screen' | 'hero'
  /** fixed = covers the viewport behind the page; absolute = fills the nearest positioned parent. */
  position?: 'fixed' | 'absolute'
  className?: string
}

/** Topographic contour lines + one soft accent glow (~7%). Hidden when "Background effects" is off. */
export function ScreenBackground({ variant = 'screen', position = 'fixed', className }: Props) {
  return (
    <div aria-hidden className={cn(position, 'inset-0 -z-10 overflow-hidden bg-bg', className)}>
      <Art
        name={variant === 'hero' ? 'topo-hero' : 'topo-screen'}
        className="bg-effect absolute inset-0 size-full object-cover opacity-60"
      />
      <div
        className="bg-effect absolute left-1/2 top-[18%] h-[46vmax] w-[64vmax] -translate-x-1/2 rounded-full bg-accent opacity-[0.04] blur-[120px]"
      />
      {variant === 'hero' && (
        <Art
          name="wireframe-terrain"
          className="bg-effect absolute inset-x-0 bottom-0 h-[30%] w-full object-cover object-top opacity-50 [mask-image:linear-gradient(to_bottom,transparent,black_45%)]"
        />
      )}
    </div>
  )
}
