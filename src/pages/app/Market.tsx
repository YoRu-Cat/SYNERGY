import { PackageSearch, Search, Tag, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ListingCard } from '../../components/cards/ListingCard'
import { usePage } from '../../components/layout/AppLayout'
import { Button, ButtonLink } from '../../components/ui/Button'
import { DropdownChip } from '../../components/ui/DropdownChip'
import { Icon } from '../../components/ui/Icon'
import { CardGrid, EmptyState } from '../../components/ui/Page'
import { useApp } from '../../context/AppState'
import type { Condition, Sport } from '../../data/types'

type Sort = 'near' | 'new' | 'low' | 'high'

export default function Market() {
  usePage('Market')
  const { listings } = useApp()
  const [q, setQ] = useState('')
  const [sport, setSport] = useState<Sport | null>(null)
  const [cond, setCond] = useState<Condition | null>(null)
  const [price, setPrice] = useState<'3000' | '7000' | '15000' | null>(null)
  const [sort, setSort] = useState<Sort | null>('near')
  const [hideSold, setHideSold] = useState<'hide' | null>(null)

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase()
    const xs = listings
      .filter((l) => !s || `${l.title} ${l.sport}`.toLowerCase().includes(s))
      .filter((l) => !sport || l.sport === sport)
      .filter((l) => !cond || l.condition === cond)
      .filter((l) => !price || l.priceRs <= Number(price))
      .filter((l) => !hideSold || l.status !== 'sold')
    const by: Record<Sort, (a: (typeof xs)[0], b: (typeof xs)[0]) => number> = {
      near: (a, b) => a.distanceKm - b.distanceKm,
      new: () => 0,
      low: (a, b) => a.priceRs - b.priceRs,
      high: (a, b) => b.priceRs - a.priceRs,
    }
    return [...xs].sort(by[sort ?? 'near'])
  }, [listings, q, sport, cond, price, sort, hideSold])

  const clear = () => {
    setQ('')
    setSport(null)
    setCond(null)
    setPrice(null)
    setHideSold(null)
  }

  return (
    <div className="mx-auto max-w-[1240px]">
      <div className="flex flex-wrap items-center gap-3">
        <div className="field-box glass-thin min-w-[240px] flex-1 basis-[300px]">
          <Icon as={Search} size={18} className="text-ink-2" />
          <label htmlFor="market-search" className="sr-only">
            Search gear
          </label>
          <input id="market-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search rackets, balls, shoes…" />
          {q && (
            <button type="button" aria-label="Clear search" onClick={() => setQ('')} className="grid size-8 place-items-center rounded-full text-ink-2 hover:bg-ink/6">
              <Icon as={X} size={16} />
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filters">
          <DropdownChip
            label="Sport"
            value={sport}
            onChange={setSport}
            anyLabel="Any sport"
            options={(['Football', 'Badminton', 'Cricket', 'Padel', 'Basketball', 'Gym'] as Sport[]).map((s) => ({ value: s, label: s }))}
          />
          <DropdownChip
            label="Condition"
            value={cond}
            onChange={setCond}
            anyLabel="Any condition"
            options={(['New', 'Like new', 'Good', 'Fair'] as Condition[]).map((c) => ({ value: c, label: c }))}
          />
          <DropdownChip
            label="Price"
            value={price}
            onChange={setPrice}
            anyLabel="Any price"
            options={[
              { value: '3000', label: 'Up to Rs 3,000' },
              { value: '7000', label: 'Up to Rs 7,000' },
              { value: '15000', label: 'Up to Rs 15,000' },
            ]}
          />
          <DropdownChip label="Sold items" value={hideSold} onChange={setHideSold} anyLabel="Show sold" options={[{ value: 'hide', label: 'Hide sold' }]} />
          <DropdownChip
            label="Sort"
            value={sort}
            onChange={(v) => setSort(v ?? 'near')}
            options={[
              { value: 'near', label: 'Nearest first' },
              { value: 'new', label: 'Newest first' },
              { value: 'low', label: 'Price: low to high' },
              { value: 'high', label: 'Price: high to low' },
            ]}
          />
        </div>
        <ButtonLink to="/app/sell" variant="primary" icon={Tag} className="ml-auto" aria-keyshortcuts="Control+N">
          Sell gear
        </ButtonLink>
      </div>

      <p className="mt-4 text-label text-ink-2" aria-live="polite">
        {shown.length} {shown.length === 1 ? 'item' : 'items'} near Model Town
      </p>

      <div className="mt-3">
        <h2 className="sr-only">Listings</h2>
        {shown.length === 0 ? (
          <EmptyState icon={PackageSearch} title="No gear matches" body="Try a wider price or another sport. New gear is posted every day.">
            <Button variant="secondary" onClick={clear}>
              Clear filters
            </Button>
          </EmptyState>
        ) : (
          <CardGrid min={240}>
            {shown.map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </CardGrid>
        )}
      </div>
    </div>
  )
}
