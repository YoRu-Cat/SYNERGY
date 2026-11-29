import type { ReactNode } from 'react'
import type { ArtName } from '../../data/types'
import { cn } from '../../lib/utils'
import { Art } from '../layout/Art'

interface ArtTileProps {
  art: ArtName
  /** Accessible description when the tile acts as a photo (listings). */
  alt?: string
  className?: string
  propClassName?: string
  children?: ReactNode
}

/** A sport's wireframe prop on a rounded tile with topographic lines. */
export function ArtTile({ art, alt, className, propClassName, children }: ArtTileProps) {
  return (
    <div className={cn('art-tile relative isolate overflow-hidden rounded-card bg-tile', className)}>
      <Art name="topo-card" className="art-tile-topo bg-effect absolute inset-0 size-full object-cover opacity-50" />
      <Art
        name={art}
        alt={alt}
        className={cn('relative mx-auto h-full w-auto max-w-[80%] p-[6%]', propClassName)}
      />
      {children}
    </div>
  )
}
