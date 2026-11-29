import { useEffect, useState, type CSSProperties } from 'react'
import { useResolvedTheme } from '../../context/ThemeContext'
import type { ArtName } from '../../data/types'
import { asset, cn } from '../../lib/utils'

export type BgArt = 'topo-screen' | 'topo-hero' | 'topo-card' | 'wireframe-terrain'

const PROPS = new Set<string>(['football', 'cricket-ball', 'shuttlecock', 'racket', 'dumbbell'])

/** URL for a kit SVG in the current (or scoped) theme. */
export function useArtUrl(name: ArtName | BgArt): string {
  const theme = useResolvedTheme()
  return asset(`art/${theme}/${name}.svg`)
}

/* Prop SVGs are fetched once and inlined, so their strokes can use `vector-effect: non-scaling-stroke`
   and stay crisp at any size (as an <img>, a 1.4px stroke in a 320px drawing shrinks to ~0.2px). */
const cache = new Map<string, Promise<string>>()
function loadSvg(url: string): Promise<string> {
  let p = cache.get(url)
  if (!p) {
    p = fetch(url)
      .then((r) => (r.ok ? r.text() : ''))
      .then((t) => t.replace(/<svg\b[^>]*?\swidth="[^"]*"/, (m) => m.replace(/\swidth="[^"]*"/, '')).replace(/<svg\b[^>]*?\sheight="[^"]*"/, (m) => m.replace(/\sheight="[^"]*"/, '')).replace('<svg', '<svg class="art-svg" focusable="false"'))
      .catch(() => '')
    cache.set(url, p)
  }
  return p
}

function InlineProp({ url, alt, className, style }: { url: string; alt?: string; className?: string; style?: CSSProperties }) {
  const [svg, setSvg] = useState<string | null>(null)
  useEffect(() => {
    let live = true
    loadSvg(url).then((t) => live && setSvg(t))
    return () => {
      live = false
    }
  }, [url])
  return (
    <span
      role={alt ? 'img' : undefined}
      aria-label={alt}
      aria-hidden={alt ? undefined : true}
      className={cn('art-img art-prop block aspect-square', className)}
      style={style}
      // Our own static kit files, not user content.
      dangerouslySetInnerHTML={svg ? { __html: svg } : undefined}
    />
  )
}

/** One of the wireframe sports props or backgrounds, used as-is from the kit. Decorative unless alt is given. */
export function Art({ name, alt, className, style }: { name: ArtName | BgArt; alt?: string; className?: string; style?: CSSProperties }) {
  const src = useArtUrl(name)
  if (PROPS.has(name)) return <InlineProp url={src} alt={alt} className={className} style={style} />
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
