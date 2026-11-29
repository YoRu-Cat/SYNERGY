import { BadgeCheck, Ban, Check, CircleDot, Clock, Flag, PauseCircle, RotateCcw, ShieldAlert, ShieldCheck, Trash2, X } from 'lucide-react'
import { useId, useState } from 'react'
import { ArtTile } from '../../components/cards/ArtTile'
import { usePage } from '../../components/layout/AppLayout'
import { Avatar } from '../../components/ui/Avatar'
import { Button, ButtonLink } from '../../components/ui/Button'
import { Chip, Pill } from '../../components/ui/Chip'
import { Icon } from '../../components/ui/Icon'
import { TextField } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { EmptyState, Panel } from '../../components/ui/Page'
import { Segmented } from '../../components/ui/Segmented'
import { useToast } from '../../components/ui/Toast'
import { useApp } from '../../context/AppState'
import type { AdminUser, QueueItem, UserStatus } from '../../data/social'
import { useHaptics } from '../../lib/haptics'
import { cn, formatRs } from '../../lib/utils'

const STATUS_UI: Record<UserStatus, { label: string; tone: 'success' | 'danger' | 'warning' | 'neutral'; icon: typeof Check }> = {
  active: { label: 'Active', tone: 'success', icon: CircleDot },
  reported: { label: 'Reported', tone: 'neutral', icon: Flag },
  suspended: { label: 'Suspended', tone: 'neutral', icon: PauseCircle },
  pending: { label: 'Pending', tone: 'warning', icon: Clock },
}

const REMOVE_REASONS = ['Misleading photo or description', 'Prohibited item', 'Scam or off-platform payment', 'Duplicate listing']

function UsersTab() {
  const { users, setUserStatus, deleteUser } = useApp()
  const toast = useToast()
  const buzz = useHaptics()
  const [filter, setFilter] = useState<UserStatus | 'all'>('all')
  const [selected, setSelected] = useState<string[]>([])
  const [toDelete, setToDelete] = useState<AdminUser | null>(null)
  const [typed, setTyped] = useState('')

  const shown = users.filter((u) => filter === 'all' || u.status === filter)
  const count = (s: UserStatus) => users.filter((u) => u.status === s).length
  const allChecked = shown.length > 0 && shown.every((u) => selected.includes(u.id))

  const bulk = (s: UserStatus) => {
    const prev = users.filter((u) => selected.includes(u.id)).map((u) => [u.id, u.status] as const)
    setUserStatus(selected, s)
    toast.show({
      title: `${selected.length} ${selected.length === 1 ? 'user' : 'users'} ${s === 'suspended' ? 'suspended' : 'restored'}.`,
      onUndo: () => prev.forEach(([id, st]) => setUserStatus([id], st)),
    })
    setSelected([])
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by status">
        <Chip selected={filter === 'all'} onClick={() => setFilter('all')}>
          All · {users.length}
        </Chip>
        {(['active', 'reported', 'suspended', 'pending'] as UserStatus[]).map((s) => (
          <Chip key={s} selected={filter === s} onClick={() => setFilter(s)}>
            {STATUS_UI[s].label} · {count(s)}
          </Chip>
        ))}
      </div>

      {selected.length > 0 && (
        <div className="glass-overlay sticky top-[92px] z-10 mt-4 flex flex-wrap items-center gap-3 rounded-[16px] px-4 py-2.5" role="region" aria-label="Bulk actions">
          <p className="font-semibold text-ink">{selected.length} selected</p>
          <Button size="sm" variant="danger" icon={PauseCircle} onClick={() => bulk('suspended')}>
            Suspend
          </Button>
          <Button size="sm" icon={RotateCcw} onClick={() => bulk('active')}>
            Restore
          </Button>
          <Button size="sm" variant="ghost" className="ml-auto" onClick={() => setSelected([])}>
            Clear selection
          </Button>
        </div>
      )}

      <div className="glass-card mt-4 overflow-x-auto rounded-panel">
        <table className="w-full min-w-[760px] text-left">
          <caption className="sr-only">Users. Select rows to suspend or restore in bulk.</caption>
          <thead>
            <tr className="border-b border-line text-caption font-semibold uppercase tracking-[0.06em] text-ink-2">
              <th scope="col" className="w-12 py-3 pl-5">
                <input
                  type="checkbox"
                  aria-label="Select all shown users"
                  checked={allChecked}
                  onChange={() => setSelected(allChecked ? [] : shown.map((u) => u.id))}
                  className="size-4 accent-[var(--accent)]"
                />
              </th>
              <th scope="col" className="py-3">User</th>
              <th scope="col" className="py-3">Area</th>
              <th scope="col" className="py-3">Joined</th>
              <th scope="col" className="py-3">Status</th>
              <th scope="col" className="py-3">Reports</th>
              <th scope="col" className="py-3 pr-5 text-right">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.map((u) => {
              const st = STATUS_UI[u.status]
              const checked = selected.includes(u.id)
              return (
                <tr key={u.id} className={cn('border-b border-line last:border-0', checked && 'bg-accent/5')}>
                  <td className="py-3 pl-5">
                    <input
                      type="checkbox"
                      aria-label={`Select ${u.name}`}
                      checked={checked}
                      onChange={() => setSelected((xs) => (checked ? xs.filter((x) => x !== u.id) : [...xs, u.id]))}
                      className="size-4 accent-[var(--accent)]"
                    />
                  </td>
                  <th scope="row" className="py-3 font-normal">
                    <span className="flex items-center gap-3">
                      <Avatar initials={u.initials} size={32} />
                      <span>
                        <span className="block font-semibold text-ink">{u.name}</span>
                        <span className="block text-caption text-ink-2">{u.email}</span>
                      </span>
                    </span>
                  </th>
                  <td className="py-3 text-ink-2">{u.area}</td>
                  <td className="py-3 text-ink-2">{u.joined}</td>
                  <td className="py-3">
                    <Pill tone={st.tone} icon={st.icon}>
                      {st.label}
                    </Pill>
                  </td>
                  <td className="py-3 tabular-nums text-ink">{u.reports}</td>
                  <td className="py-3 pr-5">
                    <span className="flex justify-end gap-1">
                      {u.status === 'suspended' ? (
                        <Button size="sm" variant="ghost" icon={RotateCcw} onClick={() => setUserStatus([u.id], 'active')} aria-label={`Restore ${u.name}`}>
                          Restore
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="ghost"
                          icon={PauseCircle}
                          onClick={() => {
                            const prev = u.status
                            setUserStatus([u.id], 'suspended')
                            toast.show({ title: `${u.name} suspended.`, onUndo: () => setUserStatus([u.id], prev) })
                          }}
                          aria-label={`Suspend ${u.name}`}
                        >
                          Suspend
                        </Button>
                      )}
                      <Button size="sm" variant="ghost" className="btn-icon text-danger" aria-label={`Delete ${u.name}`} onClick={() => setToDelete(u)}>
                        <Icon as={Trash2} size={17} />
                      </Button>
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {shown.length === 0 && <p className="p-8 text-center text-ink-2">No users with this status.</p>}
      </div>

      <Modal
        open={!!toDelete}
        onClose={() => {
          setToDelete(null)
          setTyped('')
        }}
        role="alertdialog"
        icon={Trash2}
        iconTone="danger"
        title={`Delete ${toDelete?.name}?`}
        description="This removes their profile, listings and messages for good. It can't be undone."
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setToDelete(null)
                setTyped('')
              }}
            >
              Cancel
            </Button>
            <Button
              variant="danger-filled"
              icon={Trash2}
              disabled={typed.trim() !== toDelete?.name}
              onClick={() => {
                if (!toDelete) return
                deleteUser(toDelete.id)
                setSelected((xs) => xs.filter((x) => x !== toDelete.id))
                buzz('success')
                toast.show({ title: `${toDelete.name} was deleted.`, tone: 'info' })
                setToDelete(null)
                setTyped('')
              }}
            >
              Delete user
            </Button>
          </>
        }
      >
        <TextField
          label={`Type ${toDelete?.name ?? ''} to confirm`}
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          autoComplete="off"
          valid={typed.trim() === toDelete?.name}
          helper="Names must match exactly."
        />
      </Modal>
    </>
  )
}

function QueueTab() {
  const { queue, resolveQueue, restoreQueue } = useApp()
  const toast = useToast()
  const [removing, setRemoving] = useState<QueueItem | null>(null)
  const [reason, setReason] = useState<string | null>(null)
  const id = useId()

  const resolve = (item: QueueItem, verb: string) => {
    const idx = queue.findIndex((q) => q.id === item.id)
    resolveQueue(item.id)
    toast.show({ title: `${item.title} ${verb}.`, onUndo: () => restoreQueue(item, idx) })
  }

  if (queue.length === 0) {
    return (
      <EmptyState icon={ShieldCheck} title="Queue is clear" body="Nothing is waiting for review. New listings and reports will show up here." />
    )
  }

  return (
    <>
      <ul className="space-y-3">
        {queue.map((q) => (
          <li key={q.id} className="glass-card flex flex-wrap items-center gap-4 rounded-card p-3 pr-5">
            <ArtTile art={q.art} className="size-20 shrink-0 rounded-[14px]" propClassName="p-2 max-w-full" />
            <div className="min-w-[200px] flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold text-ink">{q.title}</p>
                {q.kind === 'reported' ? (
                  <Pill tone="neutral" icon={Flag}>
                    Reported
                  </Pill>
                ) : (
                  <Pill tone="warning" icon={Clock}>
                    Pending
                  </Pill>
                )}
              </div>
              <p className="text-label text-ink-2">
                {formatRs(q.priceRs)} · {q.sellerName} · {q.submitted}
              </p>
              <p className="mt-1 text-label text-ink">{q.reason}</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" icon={Check} onClick={() => resolve(q, 'approved')}>
                Approve
              </Button>
              <Button
                size="sm"
                variant="danger"
                icon={X}
                onClick={() => {
                  setReason(null)
                  setRemoving(q)
                }}
              >
                Remove with reason
              </Button>
            </div>
          </li>
        ))}
      </ul>

      <Modal
        open={!!removing}
        onClose={() => setRemoving(null)}
        icon={Ban}
        iconTone="danger"
        title="Remove this listing?"
        description={`${removing?.sellerName} will see the reason you pick.`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setRemoving(null)}>
              Cancel
            </Button>
            <Button
              variant="danger-filled"
              disabled={!reason}
              onClick={() => {
                if (removing) resolve(removing, 'removed')
                setRemoving(null)
              }}
            >
              Remove listing
            </Button>
          </>
        }
      >
        <fieldset>
          <legend className="mb-2 text-label font-medium text-ink">Reason</legend>
          <div className="space-y-1.5">
            {REMOVE_REASONS.map((r) => (
              <label key={r} className={cn('flex cursor-pointer items-center gap-3 rounded-[12px] px-3 py-2.5', reason === r ? 'bg-danger/8 shadow-[inset_0_0_0_1.5px_var(--danger)]' : 'shadow-[inset_0_0_0_1px_var(--line-strong)] hover:bg-ink/4')}>
                <input type="radio" name={`${id}-r`} checked={reason === r} onChange={() => setReason(r)} className="size-4 accent-[var(--danger)]" />
                <span className="font-medium text-ink">{r}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </Modal>
    </>
  )
}

export default function Admin() {
  usePage('Moderate')
  const { isAdmin, users, queue } = useApp()
  const [tab, setTab] = useState<'users' | 'queue'>('users')

  if (!isAdmin) {
    return (
      <EmptyState icon={ShieldAlert} title="Admins only" body="Log in with an admin account to moderate users and listings. In this demo, any email starting with “admin” works.">
        <ButtonLink to="/app" variant="secondary">
          Back to Home
        </ButtonLink>
      </EmptyState>
    )
  }

  const flagged = users.filter((u) => u.status === 'reported').length

  return (
    <div className="mx-auto max-w-[1240px]">
      <div className="grid grid-cols-3 gap-4 max-md:grid-cols-1">
        {[
          { label: 'Users', value: users.length, icon: BadgeCheck },
          { label: 'Reported users', value: flagged, icon: Flag },
          { label: 'Listings to review', value: queue.length, icon: Clock },
        ].map((s) => (
          <Panel key={s.label} className="flex items-center gap-4" aria-label={s.label}>
            <span className="grid size-11 place-items-center rounded-[14px] bg-ink/5 text-ink-2">
              <Icon as={s.icon} size={20} />
            </span>
            <div>
              <p className="font-display text-display font-semibold text-ink">{s.value}</p>
              <p className="text-label text-ink-2">{s.label}</p>
            </div>
          </Panel>
        ))}
      </div>
      <div className="mt-6 mb-4">
        <Segmented
          label="Moderation view"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'users', label: 'Users' },
            { value: 'queue', label: `Listings queue · ${queue.length}` },
          ]}
        />
      </div>
      {tab === 'users' ? <UsersTab /> : <QueueTab />}
    </div>
  )
}
