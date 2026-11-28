import { CircleAlert, Clock, ImagePlus, Lightbulb, Send, Shrink, Tag, X } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ListingCard } from '../../components/cards/ListingCard'
import { usePage } from '../../components/layout/AppLayout'
import { Button, ButtonLink } from '../../components/ui/Button'
import { Chip, StatusPill } from '../../components/ui/Chip'
import { Icon } from '../../components/ui/Icon'
import { TextField } from '../../components/ui/Input'
import { Panel } from '../../components/ui/Page'
import { Segmented } from '../../components/ui/Segmented'
import { useApp } from '../../context/AppState'
import { sportArt } from '../../data/sessions'
import type { Condition, Listing, Sport } from '../../data/types'
import { useHaptics } from '../../lib/haptics'
import { cn, formatRs } from '../../lib/utils'

const MAX_MB = 5
const PRICE_HINT: Record<Sport, [string, number, number]> = {
  Football: ['footballs', 3000, 5000],
  Badminton: ['badminton rackets', 4000, 9000],
  Cricket: ['cricket balls', 2500, 4500],
  Padel: ['padel rackets', 9000, 18000],
  Tennis: ['tennis rackets', 6000, 15000],
  Gym: ['dumbbell sets', 5000, 12000],
  Running: ['running shoes', 4000, 10000],
  Basketball: ['basketballs', 3500, 6500],
}

interface Photo {
  name: string
  url: string
  sizeMb: number
}

/** Shrinks an image with a canvas until it is under the limit. */
async function resize(file: File): Promise<Photo> {
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, 2000 / Math.max(bmp.width, bmp.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bmp.width * scale)
  canvas.height = Math.round(bmp.height * scale)
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height)
  const blob: Blob = await new Promise((r) => canvas.toBlob((b) => r(b!), 'image/jpeg', 0.82))
  return { name: file.name.replace(/\.\w+$/, '.jpg'), url: URL.createObjectURL(blob), sizeMb: blob.size / 1048576 }
}

export default function Sell() {
  usePage('Sell gear', '/app/market')
  const navigate = useNavigate()
  const { addListing, online } = useApp()
  const buzz = useHaptics()
  const fileRef = useRef<HTMLInputElement>(null)
  const uploadId = useId()

  const [photos, setPhotos] = useState<Photo[]>([])
  const [tooBig, setTooBig] = useState<File | null>(null)
  const [resizing, setResizing] = useState(false)
  const [title, setTitle] = useState('')
  const [sport, setSport] = useState<Sport>('Football')
  const [price, setPrice] = useState('')
  const [condition, setCondition] = useState<Condition>('Good')
  const [desc, setDesc] = useState('')
  const [tried, setTried] = useState(false)
  const [submitted, setSubmitted] = useState<Listing | null>(null)

  const [hintWhat, lo, hi] = PRICE_HINT[sport]
  const errors = {
    title: title.trim().length < 4 ? 'Add a title buyers will search for, like “Adidas football size 5”.' : undefined,
    price: !price ? 'Add a price in rupees.' : Number(price) < 100 ? 'The lowest price is Rs 100.' : undefined,
  }

  const onFiles = (files: FileList | null) => {
    if (!files?.length) return
    const f = files[0]
    if (!f.type.startsWith('image/')) {
      buzz('error')
      return
    }
    if (f.size > MAX_MB * 1048576) {
      setTooBig(f)
      buzz('error')
      return
    }
    setTooBig(null)
    setPhotos((p) => [...p, { name: f.name, url: URL.createObjectURL(f), sizeMb: f.size / 1048576 }].slice(0, 5))
  }

  const submit = () => {
    setTried(true)
    if (errors.title || errors.price) {
      buzz('error')
      document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      return
    }
    const l = addListing({
      title: title.trim(),
      sport,
      priceRs: Number(price),
      condition,
      distanceKm: 0,
      art: sportArt[sport],
      description: desc.trim() || undefined,
    })
    buzz('success')
    setSubmitted(l)
    window.scrollTo({ top: 0 })
  }

  if (submitted) {
    return (
      <div className="mx-auto grid max-w-[900px] grid-cols-[minmax(0,1fr)_300px] gap-6 max-md:grid-cols-1">
        <Panel className="p-8" aria-labelledby="done-h">
          <span className="grid size-14 place-items-center rounded-full bg-warning/15 text-warning">
            <Icon as={Clock} size={26} />
          </span>
          <h2 id="done-h" className="mt-4 text-display text-ink">
            Submitted for review
          </h2>
          <p className="mt-2 text-ink-2">
            We check every new listing to keep the market safe. <span className="font-semibold text-ink">Expected wait: about 2 hours.</span> We'll notify you the moment it's live.
          </p>
          <div className="mt-4">
            <StatusPill status="pending" label="Pending review" />
          </div>
          <div className="mt-7 flex flex-wrap gap-3">
            <ButtonLink to={`/app/market/${submitted.id}`} variant="secondary">
              View listing
            </ButtonLink>
            <Button
              variant="ghost"
              onClick={() => {
                setSubmitted(null)
                setTitle('')
                setPrice('')
                setDesc('')
                setPhotos([])
                setTried(false)
              }}
            >
              Sell something else
            </Button>
          </div>
        </Panel>
        <div inert>
          <ListingCard listing={submitted} />
        </div>
      </div>
    )
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
      className="mx-auto max-w-[820px] space-y-5"
    >
      <Panel aria-labelledby="photos-h" className="p-6">
        <h2 id="photos-h" className="text-h2 text-ink">
          Photos
        </h2>
        <p className="text-label text-ink-2">Up to 5 photos, {MAX_MB} MB each. The first one is the cover.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          {photos.map((p, i) => (
            <div key={p.url} className="relative size-28 overflow-hidden rounded-[16px] bg-tile">
              <img src={p.url} alt={`Photo ${i + 1}: ${p.name}`} className="size-full object-cover" />
              <button
                type="button"
                aria-label={`Remove photo ${i + 1}`}
                onClick={() => setPhotos((xs) => xs.filter((x) => x.url !== p.url))}
                className="absolute right-1.5 top-1.5 grid size-7 place-items-center rounded-full bg-ink/80 text-bg"
              >
                <Icon as={X} size={14} />
              </button>
              {i === 0 && <span className="absolute bottom-1.5 left-1.5 rounded-full bg-ink/80 px-2 text-[11px] font-semibold text-bg">Cover</span>}
            </div>
          ))}
          {photos.length < 5 && (
            <label
              htmlFor={uploadId}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                onFiles(e.dataTransfer.files)
              }}
              className="grid size-28 cursor-pointer place-items-center rounded-[16px] border-2 border-dashed border-line-strong text-center text-ink-2 transition-colors hover:border-ink/40 hover:text-ink has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--focus)]"
            >
              <span>
                <Icon as={ImagePlus} size={24} className="mx-auto" />
                <span className="mt-1 block text-caption font-medium">Add photo</span>
              </span>
              <input
                ref={fileRef}
                id={uploadId}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  onFiles(e.target.files)
                  e.target.value = ''
                }}
              />
            </label>
          )}
        </div>
        {tooBig && (
          <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 rounded-[14px] bg-danger/8 px-4 py-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--danger)_30%,transparent)]">
            <Icon as={CircleAlert} size={18} className="text-danger" />
            <p className="min-w-0 flex-1 text-body text-ink">
              <span className="font-semibold">{tooBig.name}</span> is {(tooBig.size / 1048576).toFixed(1)} MB. The limit is {MAX_MB} MB.
            </p>
            <Button
              size="sm"
              icon={Shrink}
              disabled={resizing}
              onClick={async () => {
                setResizing(true)
                try {
                  const p = await resize(tooBig)
                  setPhotos((xs) => [...xs, p].slice(0, 5))
                  setTooBig(null)
                  buzz('success')
                } finally {
                  setResizing(false)
                }
              }}
            >
              {resizing ? 'Resizing…' : 'Resize and upload'}
            </Button>
          </div>
        )}
      </Panel>

      <Panel aria-labelledby="details-h" className="p-6">
        <h2 id="details-h" className="text-h2 text-ink">
          Details
        </h2>
        <TextField
          containerClassName="mt-4"
          label="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Adidas match football (size 5)"
          error={tried ? errors.title : undefined}
          maxLength={60}
        />
        <div className="mt-5">
          <p className="mb-2 text-label font-medium text-ink">Sport</p>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Sport">
            {(['Football', 'Badminton', 'Cricket', 'Padel', 'Basketball', 'Gym'] as Sport[]).map((s) => (
              <Chip key={s} role="radio" aria-checked={sport === s} aria-pressed={undefined} selected={sport === s} onClick={() => setSport(s)}>
                {s}
              </Chip>
            ))}
          </div>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-5 max-sm:grid-cols-1">
          <div>
            <TextField
              label="Price (Rs)"
              icon={Tag}
              inputMode="numeric"
              value={price}
              onChange={(e) => setPrice(e.target.value.replace(/[^\d]/g, ''))}
              placeholder="4,200"
              error={tried ? errors.price : undefined}
              helper={
                <span className="flex items-start gap-1.5">
                  <Icon as={Lightbulb} size={14} className="mt-px text-warning" />
                  Similar {hintWhat} sell for {formatRs(lo)} – {formatRs(hi)}
                </span>
              }
            />
          </div>
          <div>
            <p className="mb-1.5 text-label font-medium text-ink">Condition</p>
            <Segmented
              label="Condition"
              value={condition}
              onChange={setCondition}
              className="w-full"
              options={(['New', 'Like new', 'Good', 'Fair'] as Condition[]).map((c) => ({ value: c, label: c }))}
            />
          </div>
        </div>
        <label htmlFor="desc" className="mt-5 block text-label font-medium text-ink">
          Description <span className="font-normal text-ink-2">(optional)</span>
        </label>
        <textarea
          id="desc"
          rows={4}
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="How long you've used it, any marks, what's included."
          className="mt-1.5 w-full resize-y rounded-btn bg-surface px-3.5 py-2.5 text-ink shadow-[inset_0_0_0_1px_var(--line-strong)] outline-none placeholder:text-ink-3 focus:shadow-[inset_0_0_0_1.5px_var(--accent),0_0_0_4px_color-mix(in_srgb,var(--accent)_16%,transparent)]"
        />
      </Panel>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" onClick={() => navigate('/app/market')}>
          Cancel
        </Button>
        <div className="flex items-center gap-3">
          <p className={cn('text-label text-ink-2 max-sm:hidden')}>Reviewed in about 2 hours</p>
          <Button type="submit" variant="primary" size="lg" icon={Send} disabled={!online}>
            {online ? 'Submit for review' : 'Paused while offline'}
          </Button>
        </div>
      </div>
    </form>
  )
}
