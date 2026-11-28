import type { CSSProperties } from 'react'
import { useResolvedTheme } from '../../context/ThemeContext'
import type { ArtName } from '../../data/types'
import { asset, cn } from '../../lib/utils'

export type BgArt = 'topo-screen' | 'topo-hero' | 'topo-card' | 'wireframe-terrain'

/** URL for a kit SVG in the current (or scoped) theme. */
export function useArtUrl(name: ArtName | BgArt): string {
  const theme = useResolvedTheme()
  return asset(`art/${theme}/${name}.svg`)
}

/** One of the wireframe sports props or backgrounds, used as-is from the kit. Decorative unless alt is given. */
export function Art({ name, alt, className, style }: { name: ArtName | BgArt; alt?: string; className?: string; style?: CSSProperties }) {
  const src = useArtUrl(name)
  return (
    <img
      src={src}
      alt={alt ?? ''}
      aria-hidden={alt ? undefined : true}
      draggable={false}
      decoding="async"
      className={cn('art-img', className)}
      style={style}
    />
  )
}
