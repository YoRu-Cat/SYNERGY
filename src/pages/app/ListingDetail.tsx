import {
  ArrowRight,
  BadgeCheck,
  Check,
  Flag,
  Handshake,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  PackageX,
  Receipt,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useId, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArtTile } from '../../components/cards/ArtTile'
import { ListingRow } from '../../components/cards/ListingCard'
import { usePage } from '../../components/layout/AppLayout'
import { ReportDialog } from '../../components/overlays/ReportDialog'
import { Avatar } from '../../components/ui/Avatar'
import { Button, ButtonLink } from '../../components/ui/Button'
import { Pill, StatusPill } from '../../components/ui/Chip'
import { Icon } from '../../components/ui/Icon'
import { Modal } from '../../components/ui/Modal'
import { EmptyState, Panel } from '../../components/ui/Page'
import { useToast } from '../../components/ui/Toast'
import { useApp, type Purchase } from '../../context/AppState'
import { getPerson } from '../../data/players'
import type { Listing } from '../../data/types'
import { useHaptics } from '../../lib/haptics'
import { cn, formatKm, formatRs } from '../../lib/utils'

const DELIVERY_FEE = 250

function MoreMenu({ onReport, onShare }: { onReport: () => void; onShare: () => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const id = useId()
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>('[role=menuitem]')?.focus())
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])
  const item = 'flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-left font-medium hover:bg-ink/6 focus:bg-ink/6 outline-none'
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="More actions"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen((o) => !o)}
        className="btn btn-secondary btn-icon"
      >
        <Icon as={MoreHorizontal} size={20} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id={id}
            role="menu"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="glass-overlay absolute right-0 top-full z-30 mt-2 w-52 rounded-[16px] p-1.5"
            onKeyDown={(e) => {
              if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
              e.preventDefault()
              const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[role=menuitem]'))
              const i = items.indexOf(document.activeElement as HTMLElement)
              items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus()
            }}
          >
            <button type="button" role="menuitem" className={cn(item, 'text-ink')} onClick={() => (setOpen(false), onShare())}>
              <Icon as={Share2} size={17} /> Share listing
            </button>
            <button type="button" role="menuitem" className={cn(item, 'text-danger')} onClick={() => (setOpen(false), onReport())}>
              <Icon as={Flag} size={17} /> Report listing
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function StepDots({ step }: { step: number }) {
  const labels = ['Delivery', 'Confirm', 'Receipt']
  return (
    <ol className="mb-5 flex items-center gap-2" aria-label="Purchase steps">
      {labels.map((l, i) => (
        <li key={l} className="flex items-center gap-2" aria-current={i === step ? 'step' : undefined}>
          <span
            className={cn(
              'grid size-6 place-items-center rounded-full text-[11px] font-bold',
              i < step ? 'bg-success text-white' : i === step ? 'bg-ink text-bg' : 'bg-ink/8 text-ink-2',
            )}
          >
            {i < step ? <Icon as={Check} size={13} /> : i + 1}
          </span>
          <span className={cn('text-label', i === step ? 'font-semibold text-ink' : 'text-ink-2')}>{l}</span>
          {i < labels.length - 1 && <span aria-hidden className="mx-1 h-px w-6 bg-line-strong" />}
        </li>
      ))}
    </ol>
  )
}

/** Buy flow [12b delivery → 12c confirm → 12d receipt]. */
function BuyDialog({ listing, open, onClose }: { listing: Listing; open: boolean; onClose: () => void }) {
  const { buy, online } = useApp()
  const buzz = useHaptics()
  const seller = getPerson(listing.sellerId)
  const [step, setStep] = useState(0)
  const [delivery, setDelivery] = useState<'pickup' | 'seller'>('pickup')
  const [address, setAddress] = useState('')
  const [tried, setTried] = useState(false)
  const addrId = useId()
  const fee = delivery === 'seller' ? DELIVERY_FEE : 0
  const cancelUntil = '10:14 PM'

  useEffect(() => {
    if (open) {
      setStep(0)
      setTried(false)
    }
  }, [open])

  const next = () => {
    if (step === 0) {
      if (delivery === 'seller' && address.trim().length < 8) {
        setTried(true)
        buzz('error')
        document.getElementById(addrId)?.focus()
        return
      }
      setStep(1)
    } else if (step === 1) {
      const p: Purchase = { listingId: listing.id, delivery, address: delivery === 'seller' ? address : undefined, cancelUntil }
      buy(p)
      buzz('success')
      setStep(2)
    }
  }

  const titles = ['How do you want it?', 'Check and confirm', "It's yours"]
  const option = (value: 'pickup' | 'seller', icon: typeof Handshake, title: string, body: string, price: string) => (
    <label
      className={cn(
        'flex cursor-pointer items-start gap-3 rounded-[16px] p-4 transition-colors',
        delivery === value ? 'bg-accent/8 shadow-[inset_0_0_0_1.5px_var(--accent)]' : 'shadow-[inset_0_0_0_1px_var(--line-strong)] hover:bg-ink/4',
      )}
    >
      <input type="radio" name="delivery" value={value} checked={delivery === value} onChange={() => setDelivery(value)} className="mt-1 size-4 accent-[var(--accent)]" />
      <Icon as={icon} size={20} className="mt-0.5 text-ink-2" />
      <span className="flex-1">
        <span className="block font-semibold text-ink">{title}</span>
        <span className="block text-label text-ink-2">{body}</span>
      </span>
      <span className="font-semibold text-ink">{price}</span>
    </label>
  )

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      icon={step === 2 ? BadgeCheck : ShoppingBag}
      iconTone={step === 2 ? 'accent' : 'accent'}
      title={titles[step]}
      description={step === 2 ? `${seller?.name} has been told. Pay cash when you get it.` : listing.title}
      footer={
        step < 2 ? (
          <>
            <Button variant="secondary" onClick={() => (step === 0 ? onClose() : setStep(0))}>
              {step === 0 ? 'Cancel' : 'Back'}
            </Button>
            <Button variant="primary" iconRight={step === 0 ? ArrowRight : undefined} icon={step === 1 ? Check : undefined} disabled={!online} onClick={next}>
              {step === 0 ? 'Continue' : `Confirm · ${formatRs(listing.priceRs + fee)}`}
            </Button>
          </>
        ) : (
          <>
            <Button variant="secondary" onClick={onClose}>
              Done
            </Button>
            <ButtonLink to="/app/messages" variant="ghost" icon={MessageCircle}>
              Message {seller?.name.split(' ')[0]}
            </ButtonLink>
          </>
        )
      }
    >
      <StepDots step={step} />
      {step === 0 && (
        <fieldset className="space-y-2.5">
          <legend className="sr-only">Delivery</legend>
          {option('pickup', Handshake, 'Meet and pick up', `Meet ${seller?.name.split(' ')[0]} near ${formatKm(listing.distanceKm)} away. Check it before you pay.`, 'Free')}
          {option('seller', Truck, 'Seller delivers', 'Delivered to your address within 2 days.', formatRs(DELIVERY_FEE))}
          {delivery === 'seller' && (
            <div className="pt-2">
              <label htmlFor={addrId} className="text-label font-medium text-ink">
                Delivery address
              </label>
              <textarea
                id={addrId}
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                aria-invalid={tried && address.trim().length < 8 ? true : undefined}
                aria-describedby={`${addrId}-msg`}
                placeholder="House, street, block and area"
                className={cn(
                  'mt-1.5 w-full resize-none rounded-btn bg-surface px-3.5 py-2.5 text-ink outline-none placeholder:text-ink-3',
                  tried && address.trim().length < 8
                    ? 'shadow-[inset_0_0_0_1.5px_var(--danger)]'
                    : 'shadow-[inset_0_0_0_1px_var(--line-strong)] focus:shadow-[inset_0_0_0_1.5px_var(--accent),0_0_0_4px_color-mix(in_srgb,var(--accent)_16%,transparent)]',
                )}
              />
              <p id={`${addrId}-msg`} className={cn('mt-1 text-caption', tried && address.trim().length < 8 ? 'font-medium text-danger' : 'text-ink-2')}>
                {tried && address.trim().length < 8 ? 'Add your full address so the seller can deliver, e.g. “24-C, Block C, Model Town”.' : 'Only the seller sees this.'}
              </p>
            </div>
          )}
        </fieldset>
      )}
      {step === 1 && (
        <div className="rounded-[18px] bg-ink/4 p-4">
          <div className="flex items-center gap-3">
            <ArtTile art={listing.art} className="size-16 shrink-0 rounded-[12px]" propClassName="p-1.5 max-w-full" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-ink">{listing.title}</p>
              <p className="text-label text-ink-2">
                {listing.condition} · sold by {seller?.name}
              </p>
            </div>
          </div>
          <dl className="mt-4 space-y-2 text-body">
            <div className="flex justify-between">
              <dt className="text-ink-2">Item</dt>
              <dd className="font-medium text-ink">{formatRs(listing.priceRs)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-2">{delivery === 'seller' ? 'Delivery' : 'Pick up'}</dt>
              <dd className="font-medium text-ink">{fee ? formatRs(fee) : 'Free'}</dd>
            </div>
            {delivery === 'seller' && (
              <div className="flex justify-between gap-6">
                <dt className="text-ink-2">To</dt>
                <dd className="text-right font-medium text-ink">{address}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-line pt-2 text-h2">
              <dt className="font-semibold text-ink">Total</dt>
              <dd className="font-display font-semibold text-ink">{formatRs(listing.priceRs + fee)}</dd>
            </div>
          </dl>
          <p className="mt-3 flex items-center gap-2 text-caption text-ink-2">
            <Icon as={ShieldCheck} size={14} /> Cash on delivery or meet-up. You can cancel free for 30 minutes.
          </p>
        </div>
      )}
      {step === 2 && (
        <div className="rounded-[18px] bg-success/8 p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--success)_25%,transparent)]">
          <p className="flex items-center gap-2 font-semibold text-ink">
            <Icon as={Receipt} size={18} /> Order SYN-{listing.id.length * 377 + 1024}
          </p>
          <p className="mt-1 text-label text-ink-2">
            {listing.title} · {formatRs(listing.priceRs + fee)} · {delivery === 'seller' ? 'Seller delivers' : 'Meet and pick up'}
          </p>
          <p className="mt-3 text-label text-ink">
            Cancel purchase · <span className="font-semibold">free until {cancelUntil}</span> · Report a problem
          </p>
        </div>
      )}
    </Modal>
  )
}

export default function ListingDetail() {
  const { id = '' } = useParams()
  const { listings, purchases, cancelPurchase, startConversation, online } = useApp()
  const l = listings.find((x) => x.id === id)
  usePage(l?.title ?? 'Listing not found', '/app/market')
  const navigate = useNavigate()
  const toast = useToast()
  const [photo, setPhoto] = useState(0)
  const [buying, setBuying] = useState(false)
  const [report, setReport] = useState(false)
  const [cancelAsk, setCancelAsk] = useState(false)

  if (!l) {
    return (
      <EmptyState icon={PackageX} title="This listing is gone" body="It may have sold or been removed.">
        <ButtonLink to="/app/market" variant="secondary">
          Back to Market
        </ButtonLink>
      </EmptyState>
    )
  }

  const seller = getPerson(l.sellerId)
  const purchase = purchases[l.id]
  const sold = l.status === 'sold'
  const mine = l.sellerId === 'me'
  const views = [
    { cls: 'max-w-[70%]', style: {} },
    { cls: 'max-w-[90%]', style: { transform: 'rotate(-18deg) scale(1.1)' } },
    { cls: 'max-w-[55%]', style: { transform: 'rotate(24deg)' } },
  ]
  const similar = listings.filter((x) => x.id !== l.id && x.sport === l.sport && x.status !== 'pending').slice(0, 3)

  return (
    <div className="ts-stack mx-auto grid max-w-[1100px] grid-cols-[minmax(0,1fr)_380px] gap-5 max-lg:grid-cols-1">
      <div className="space-y-5">
        <Panel className="p-2" aria-label="Photos">
          <ArtTile art={l.art} alt={`${l.title}, photo ${photo + 1} of 3`} className="aspect-[4/3] rounded-[20px]" propClassName={views[photo].cls}>
            {sold && (
              <div className="absolute left-4 top-4">
                <StatusPill status="sold" />
              </div>
            )}
          </ArtTile>
          <div className="mt-2 flex gap-2" role="group" aria-label="Choose photo">
            {views.map((v, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Photo ${i + 1}`}
                aria-pressed={photo === i}
                onClick={() => setPhoto(i)}
                className={cn('size-20 overflow-hidden rounded-[14px]', photo === i ? 'ring-2 ring-accent ring-offset-2 ring-offset-surface' : 'opacity-70 hover:opacity-100')}
              >
                <ArtTile art={l.art} className="size-full rounded-[14px]" propClassName={cn(v.cls, 'p-1')} />
              </button>
            ))}
          </div>
        </Panel>
        {l.description && (
          <Panel aria-labelledby="desc-h">
            <h2 id="desc-h" className="text-h2 text-ink">
              About this item
            </h2>
            <p className="mt-2 max-w-[65ch] text-ink">{l.description}</p>
          </Panel>
        )}
        {similar.length > 0 && (
          <Panel className="p-3" aria-labelledby="sim-h">
            <h2 id="sim-h" className="px-2 pb-1 pt-2 text-h2 text-ink">
              Similar gear nearby
            </h2>
            {similar.map((x) => (
              <ListingRow key={x.id} listing={x} />
            ))}
          </Panel>
        )}
      </div>

      <div className="space-y-5">
        <Panel className="lg:sticky lg:top-[100px]" aria-label="Price and seller">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-display text-hero font-semibold text-ink">{formatRs(l.priceRs)}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Pill tone={l.condition === 'New' || l.condition === 'Like new' ? 'success' : 'neutral'} icon={BadgeCheck}>
                  {l.condition}
                </Pill>
                <span className="flex items-center gap-1 text-label text-ink-2">
                  <Icon as={MapPin} size={14} /> {formatKm(l.distanceKm)} away
                </span>
                <span className="text-label text-ink-2">· {l.postedAgo}</span>
              </div>
            </div>
            <MoreMenu
              onReport={() => setReport(true)}
              onShare={() => {
                void navigator.clipboard?.writeText(window.location.href)
                toast.show({ title: 'Link copied.', tone: 'info' })
              }}
            />
          </div>

          <div className="mt-6">
            {mine ? (
              <div className="rounded-[14px] bg-warning/10 p-4" role="status">
                <StatusPill status="pending" label="Pending review" />
                <p className="mt-2 text-label text-ink-2">This is your listing. Our team usually reviews new listings in about 2 hours.</p>
              </div>
            ) : purchase ? (
              <div className="rounded-[16px] bg-success/8 p-4" role="status">
                <p className="flex items-center gap-2 font-semibold text-ink">
                  <Icon as={Check} size={18} className="text-success" /> You bought this
                </p>
                <p className="mt-1 text-label text-ink-2">{purchase.delivery === 'seller' ? `Delivering to ${purchase.address}` : `Meet ${seller?.name.split(' ')[0]} to pick it up.`}</p>
                <p className="mt-3 flex flex-wrap items-center gap-x-1.5 text-label">
                  <button type="button" onClick={() => setCancelAsk(true)} className="font-semibold text-ink underline underline-offset-4">
                    Cancel purchase
                  </button>
                  · free until {purchase.cancelUntil} ·
                  <button type="button" onClick={() => setReport(true)} className="font-semibold text-ink underline underline-offset-4">
                    Report a problem
                  </button>
                </p>
              </div>
            ) : sold ? (
              <Button variant="primary" disabled className="w-full">
                Sold
              </Button>
            ) : (
              <div className="flex flex-col gap-2.5">
                <Button variant="primary" size="lg" icon={ShoppingBag} disabled={!online} onClick={() => setBuying(true)}>
                  {online ? 'Buy now' : 'Buying paused (offline)'}
                </Button>
                <Button
                  variant="secondary"
                  icon={MessageCircle}
                  disabled={!online}
                  onClick={() => navigate(`/app/messages/${startConversation(l.sellerId, { label: l.title, to: `/app/market/${l.id}` })}`)}
                >
                  Message seller
                </Button>
              </div>
            )}
          </div>

          {seller && !mine && (
            <div className="mt-6 flex items-center gap-3 border-t border-line pt-5">
              <Avatar initials={seller.initials} size={48} online={seller.online} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">{seller.name}</p>
                <p className="text-label text-ink-2">Usually replies within an hour</p>
              </div>
              <ButtonLink to={`/app/players/${seller.id}`} size="sm" variant="ghost">
                Profile
              </ButtonLink>
            </div>
          )}
          <p className="mt-5 flex items-start gap-2 text-caption text-ink-2">
            <Icon as={ShieldCheck} size={14} className="mt-px" /> Meet in a public place and check the item before you pay.
          </p>
        </Panel>
      </div>

      <BuyDialog listing={l} open={buying} onClose={() => setBuying(false)} />
      <ReportDialog open={report} onClose={() => setReport(false)} kind="listing" name={l.title} />
      <Modal
        open={cancelAsk}
        onClose={() => setCancelAsk(false)}
        icon={PackageX}
        iconTone="danger"
        title="Cancel this purchase?"
        description={`It's free until ${purchase?.cancelUntil ?? ''}. ${seller?.name} will be told.`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setCancelAsk(false)}>
              Keep it
            </Button>
            <Button
              variant="danger-filled"
              onClick={() => {
                cancelPurchase(l.id)
                setCancelAsk(false)
                toast.show({ title: 'Purchase cancelled. No charge.', tone: 'info' })
              }}
            >
              Cancel purchase
            </Button>
          </>
        }
      />
    </div>
  )
}
