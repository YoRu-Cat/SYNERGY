import LocomotiveScroll from 'locomotive-scroll'
import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { usePrefs } from '../context/PrefsContext'

/**
 * Locomotive Scroll (Lenis under the hood) for smooth page scrolling plus `data-scroll-speed` parallax.
 * Turned off entirely when reduce motion is on (our toggle or the OS setting): plain native scroll then.
 */

let instance: LocomotiveScroll | null = null
let locks = 0
let create: (() => void) | null = null

/** Pause page scrolling (open dialogs, palette). Calls nest. */
export function lockScroll() {
  locks += 1
  instance?.stop()
}

export function unlockScroll() {
  locks = Math.max(0, locks - 1)
  if (locks === 0) instance?.start()
}

/** Smoothly scroll to an element or selector. Falls back to native scrolling when smooth scroll is off. */
export function smoothScrollTo(target: string | HTMLElement, offset = -96) {
  const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target
  if (!el) return
  if (instance) {
    instance.scrollTo(el, { offset, duration: 1.2 })
  } else {
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset })
  }
}

/** Re-scan the page for `data-scroll` elements (call after content mounts late, e.g. after the intro). */
export function refreshSmoothScroll() {
  create?.()
}

export function SmoothScroll() {
  const { reducedMotion } = usePrefs()
  const { pathname } = useLocation()
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    const destroy = () => {
      instance?.destroy()
      instance = null
    }
    if (reducedMotion) {
      destroy()
      create = null
      return
    }
    create = () => {
      destroy()
      instance = new LocomotiveScroll({
        lenisOptions: {
          lerp: 0.1,
          smoothWheel: true,
          allowNestedScroll: true,
          // Let dialogs, menus and inner scroll areas scroll natively.
          prevent: (node: HTMLElement) => !!node.closest('[role=dialog],[role=listbox],[role=menu],[role=log],[data-lenis-prevent]'),
        },
      })
      if (locks > 0) instance.stop()
    }
    // Wait a beat so lazily loaded pages are in the DOM before Locomotive scans for [data-scroll].
    timer.current = window.setTimeout(() => create?.(), 120)
    return () => {
      window.clearTimeout(timer.current)
      destroy()
    }
  }, [reducedMotion, pathname])

  return null
}

/** Thin electric-blue bar across the top showing how far down the page you are. Replaces the scrollbar. */
export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const p = max > 4 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    const ro = new ResizeObserver(onScroll)
    ro.observe(document.body)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      ro.disconnect()
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[500] h-[3px]">
      <div
        ref={barRef}
        className="h-full origin-left bg-[var(--electric)]"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  )
}
