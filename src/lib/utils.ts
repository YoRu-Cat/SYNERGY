/** URL for a file in public/, respecting the base path (e.g. /SYNERGY/ on GitHub Pages). */
export function asset(path: string): string {
  return import.meta.env.BASE_URL + path.replace(/^\//, '')
}

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ')
}

export function formatRs(amount: number): string {
  if (amount === 0) return 'Free'
  return `Rs ${amount.toLocaleString('en-PK')}`
}

const dayFmt = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

function formatClock(d: Date): string {
  const h = d.getHours()
  const m = d.getMinutes()
  const h12 = h % 12 === 0 ? 12 : h % 12
  return m === 0 ? `${h12}` : `${h12}:${String(m).padStart(2, '0')}`
}

function meridiem(d: Date): string {
  return d.getHours() < 12 ? 'AM' : 'PM'
}

/** "Fri 28 Nov" */
export function formatDay(iso: string): string {
  return dayFmt.format(new Date(iso)).replace(',', '')
}

/** "6 PM", "7:30 AM", or "6–8 PM" when an end time is given. */
export function formatTime(startIso: string, endIso?: string): string {
  const s = new Date(startIso)
  if (!endIso) return `${formatClock(s)} ${meridiem(s)}`
  const e = new Date(endIso)
  if (meridiem(s) === meridiem(e)) return `${formatClock(s)}–${formatClock(e)} ${meridiem(e)}`
  return `${formatClock(s)} ${meridiem(s)}–${formatClock(e)} ${meridiem(e)}`
}

/** "Fri 28 Nov · 6–8 PM" */
export function formatWhen(startIso: string, endIso?: string): string {
  return `${formatDay(startIso)} · ${formatTime(startIso, endIso)}`
}

export function formatKm(km: number): string {
  return `${km.toFixed(1)} km`
}
