import { CloudOff, RefreshCw, TriangleAlert } from 'lucide-react'
import { Component, useEffect, type ErrorInfo, type ReactNode } from 'react'
import { isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { asset } from '../lib/utils'
import { NotFound } from './PublicPages'

/** A new deploy replaced the code-split files an old tab is asking for. */
function isChunkError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '')
  return /dynamically imported module|Importing a module script failed|Failed to fetch|ChunkLoadError|Loading chunk/i.test(msg)
}

/**
 * Full-page error screen. Deliberately self-contained (plain links, no router or app context)
 * so it still renders when the thing that broke is the app shell itself.
 */
export function ErrorScreen({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const chunk = isChunkError(error)
  const detail = error instanceof Error ? `${error.name}: ${error.message}` : String(error ?? 'Unknown error')
  const home = import.meta.env.BASE_URL

  useEffect(() => {
    document.title = chunk ? 'Update available · Synergy' : 'Something went wrong · Synergy'
  }, [chunk])

  return (
    <main id="main" role="alert" className="relative grid min-h-dvh place-items-center overflow-hidden bg-bg px-6 text-ink">
      <img aria-hidden alt="" src={asset('art/light/topo-hero.svg')} className="bg-effect absolute inset-0 size-full object-cover opacity-60 dark:hidden" />
      <img aria-hidden alt="" src={asset('art/dark/topo-hero.svg')} className="bg-effect absolute inset-0 hidden size-full object-cover opacity-60 dark:block" />
      <div className="glass-card relative w-full max-w-[480px] rounded-modal p-8 text-center">
        <span className={`mx-auto grid size-14 place-items-center rounded-full ${chunk ? 'bg-accent/12 text-accent' : 'bg-danger/12 text-danger'}`}>
          {chunk ? <CloudOff className="size-7" strokeWidth={1.75} aria-hidden /> : <TriangleAlert className="size-7" strokeWidth={1.75} aria-hidden />}
        </span>
        <h1 className="mt-4 text-display text-ink">{chunk ? 'Synergy was updated' : 'Something went wrong'}</h1>
        <p className="mt-2 text-ink-2">
          {chunk
            ? 'A newer version is live. Reload to get it. Your settings are saved.'
            : "This screen hit an error. Reloading usually fixes it, and your settings are saved on this device."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" className="btn btn-primary" onClick={() => (onRetry ? onRetry() : window.location.reload())}>
            <RefreshCw className="size-[18px]" strokeWidth={1.75} aria-hidden /> Reload
          </button>
          <a href={home} className="btn btn-secondary">
            Home page
          </a>
        </div>
        {!chunk && (
          <details className="mt-6 text-left">
            <summary className="cursor-pointer text-label font-medium text-ink-2">Technical details</summary>
            <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap rounded-[12px] bg-ink/5 p-3 text-caption text-ink-2">{detail}</pre>
          </details>
        )}
      </div>
    </main>
  )
}

/** Router errorElement: 404s get the 404 page, everything else the error screen. */
export function RouteErrorScreen() {
  const error = useRouteError()
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />
  return <ErrorScreen error={error} />
}

/** Last line of defence for errors outside the router (providers, narration…). */
export class AppErrorBoundary extends Component<{ children: ReactNode }, { error: unknown }> {
  state: { error: unknown } = { error: null }

  static getDerivedStateFromError(error: unknown) {
    return { error }
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error('Synergy crashed:', error, info.componentStack)
  }

  render() {
    if (this.state.error) return <ErrorScreen error={this.state.error} />
    return this.props.children
  }
}
