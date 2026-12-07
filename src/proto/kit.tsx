import { useState } from 'react'
import {
  FREQS,
  KIT_CATEGORIES,
  KIT_STATUS,
  SUGGESTED_CATEGORY,
  SUGGESTED_ITEMS,
  TODAY,
  addDays,
  fmtDate,
  fmtTime,
  freqLabel,
  statusLabel,
  uid,
  whenLabel,
  type Freq,
  type KitCategory,
  type KitItem,
  type KitStatus,
  type Reminder,
} from './data'
import { useStore } from './store'
import { itemName, upcomingReminders, useAck, useKitActions } from './kitLogic'
import { Btn, Card, Chip, Dialog, Field, Header, HeaderAction, Icon, IconTile, LinkBtn, List, LunaMark, Note, Pouch, Row, Screen, Section, Segmented, StatusLabel, Stepper, Title, Toggle, type Tone } from './ui'

type P = { params?: Record<string, string> }

/* ---------------- shared pieces ---------------- */

const STATUS_TONE: Record<KitStatus, Tone> = { available: 'success', low: 'warn', needs: 'alert' }
export function StatusBadge({ s }: { s: KitStatus }) {
  return <StatusLabel tone={STATUS_TONE[s]}>{statusLabel(s)}</StatusLabel>
}

export function ReminderLine({ itemId }: { itemId: string }) {
  const { d } = useStore()
  const r = d.reminders.find((x) => x.itemId === itemId)
  if (!r) return <>No restock reminder</>
  if (!r.enabled) return <>Reminder paused · {freqLabel(r).toLowerCase()}</>
  if (d.remindersPaused) return <>Reminders paused · was {fmtDate(r.date)}</>
  return (
    <>
      {freqLabel(r)} · next {fmtDate(r.date)}, {fmtTime(r.time)}
    </>
  )
}

/** Quiet confirmation shown on a card right after an item is restocked. */
function RestockedMark() {
  return (
    <span className="luna-rise inline-flex shrink-0 items-center">
      <StatusLabel tone="success" icon="check">
        Restocked
      </StatusLabel>
    </span>
  )
}

/** Essentials card: name, category, quantity, status segments and actions. */
function KitItemCard({ k, acked, onStatus, onEdit, onRestock, onReminder }: { k: KitItem; acked: boolean; onStatus: (s: KitStatus) => void; onEdit: () => void; onRestock: () => void; onReminder: () => void }) {
  const { d } = useStore()
  const r = d.reminders.find((x) => x.itemId === k.id)
  return (
    <div className={`rounded-chip border-[0.75px] p-4 transition-colors duration-500 ${acked ? 'border-teal bg-teal-50' : 'border-line bg-athena'}`}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[16px] leading-tight">{k.name}</h3>
          <div className="mt-1.5 text-[12px] font-semibold text-slate">
            {k.category ? `${k.category} · ` : ''}Usually carry: {k.qty}
            {k.restockedOn ? ` · restocked ${k.restockedOn.toLowerCase()}` : ''}
          </div>
        </div>
        {acked ? (
          <RestockedMark />
        ) : (
          r?.enabled &&
          !d.remindersPaused && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-label border-[0.6px] border-ink px-2 py-1 text-[11px] leading-none font-semibold">
              <Icon name="reminder" size={11} />
              {freqLabel(r)}
            </span>
          )
        )}
      </div>
      <div className="mt-3">
        <Segmented
          label={`${k.name} status`}
          value={k.status}
          onChange={onStatus}
          options={[
            { id: 'available', label: 'Available' },
            { id: 'low', label: 'Running Low' },
            { id: 'needs', label: 'Needs Restock' },
          ]}
        />
      </div>
      <button type="button" onClick={onReminder} className="mt-2 flex min-h-11 w-full items-center gap-2 text-left text-[12.5px] text-slate">
        <span className="flex-1">
          <ReminderLine itemId={k.id} />
        </span>
        <span className="t-link text-[12px]">{r ? 'Edit reminder' : 'Set reminder'}</span>
      </button>
      <div className="mt-1 flex gap-2">
        {k.status !== 'available' && (
          <Btn size="sm" icon="check" onClick={onRestock} className="flex-1">
            Mark as Restocked
          </Btn>
        )}
        <Btn size="sm" variant="secondary" onClick={onEdit} className={k.status !== 'available' ? '' : 'flex-1'}>
          Edit
        </Btn>
      </div>
    </div>
  )
}

/**
 * One scheduled reminder with every action: restock, snooze, edit, pause/resume, delete.
 * Used by Upcoming reminders and by Profile → Restock Reminders, so both always agree.
 */
function ReminderCard({ r }: { r: Reminder }) {
  const { d, set, push, toast, log } = useStore()
  const { restock, snooze } = useKitActions()
  const [acked, ack] = useAck()
  const [confirmDel, setConfirmDel] = useState(false)
  const item = d.kit.find((k) => k.id === r.itemId)
  if (!item) return null
  const paused = !r.enabled
  const dimmed = (paused || d.remindersPaused) && acked !== r.id
  const isAcked = acked === r.id

  const togglePause = () => {
    log(paused ? 'reminder:resumed' : 'reminder:paused')
    set((c) => ({ ...c, reminders: c.reminders.map((x) => (x.id === r.id ? { ...x, enabled: paused } : x)) }))
    toast(paused ? `${item.name} reminder resumed` : `${item.name} reminder paused`)
  }
  const del = () => {
    log('reminder:deleted')
    set((c) => ({ ...c, reminders: c.reminders.filter((x) => x.id !== r.id) }))
    setConfirmDel(false)
    toast('Reminder deleted')
  }

  return (
    <div className={`rounded-chip border-[0.75px] p-4 transition-colors duration-500 ${isAcked ? 'border-teal bg-teal-50' : 'border-line bg-athena'}`}>
      <div className={`flex items-start gap-3 transition-opacity ${dimmed ? 'opacity-60' : ''}`}>
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-champagne">
          <Icon name="reminder" size={18} className="text-midnight" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-[16px] leading-tight">{item.name}</h3>
          <div className="mt-1 text-[13px] font-semibold">
            {whenLabel(r.date)} · {fmtTime(r.time)}
          </div>
          <div className="text-[12.5px] text-slate">Repeats {freqLabel(r).toLowerCase()}</div>
        </div>
        {isAcked ? <RestockedMark /> : paused ? <StatusLabel tone="warn">Paused</StatusLabel> : <StatusBadge s={item.status} />}
      </div>

      <div className="mt-3 space-y-2">
        <Btn icon="check" onClick={() => (restock(item.id), ack(r.id))}>
          Mark as Restocked
        </Btn>
        <div className="grid grid-cols-2 gap-2">
          <Btn variant="secondary" size="sm" disabled={paused} onClick={() => snooze(r.id)} className="w-full">
            Snooze 1 day
          </Btn>
          <Btn variant="secondary" size="sm" onClick={() => push('reminderSetup', { id: r.id })} className="w-full">
            Edit reminder
          </Btn>
        </div>
        <div className="flex items-center justify-between">
          <LinkBtn onClick={togglePause}>{paused ? 'Resume reminder' : 'Pause reminder'}</LinkBtn>
          <LinkBtn onClick={() => setConfirmDel(true)}>Delete reminder</LinkBtn>
        </div>
      </div>

      {confirmDel && (
        <Dialog
          title={`Delete the ${item.name} reminder?`}
          onClose={() => setConfirmDel(false)}
          actions={
            <>
              <Btn onClick={del}>Delete reminder</Btn>
              <Btn variant="secondary" onClick={() => setConfirmDel(false)}>
                Keep it
              </Btn>
            </>
          }
        >
          The item stays in your kit. You can set a new reminder any time.
        </Dialog>
      )}
    </div>
  )
}

/* ---------------- My Kit (tab) ---------------- */
export function KitScreen() {
  const { d, push, set, log } = useStore()
  const { restock } = useKitActions()
  const [acked, ack] = useAck()
  const [filter, setFilter] = useState<KitStatus | null>(null)
  const count = (s: KitStatus) => d.kit.filter((k) => k.status === s).length
  const up = upcomingReminders(d)
  const items = filter ? d.kit.filter((k) => k.status === filter) : d.kit
  const setStatus = (id: string, status: KitStatus) => {
    log(`kit:status:${status}`)
    set((c) => ({ ...c, kit: c.kit.map((k) => (k.id === id ? { ...k, status } : k)) }))
  }
  return (
    <Screen header={<Header title="My Kit" right={<HeaderAction onClick={() => push('kitEdit')}>Add</HeaderAction>} />} footer={
        <Btn variant="accent" iconLeft="plus" onClick={() => push('kitEdit')}>
          Add an item
        </Btn>
      }>
      <Title sub="The essentials you usually carry in your Luna pouch.">Your care pouch checklist</Title>

      {/* Physical pouch vs. digital list */}
      <div className="mt-4 rounded-card bg-champagne/50 px-3 pt-4 pb-3">
        <div className="flex justify-center">
          <Pouch size={200} />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-control bg-athena p-3">
            <div className="flex items-center gap-2">
              <Icon name="kit" size={18} className="text-lavender" />
              <span className="text-[11px] font-bold tracking-wider text-slate uppercase">In your pouch</span>
            </div>
            <p className="mt-1.5 text-[12.5px] leading-snug text-graphite">The real items you carry. Luna can’t see or detect them.</p>
          </div>
          <div className="rounded-control bg-athena p-3">
            <div className="flex items-center gap-2">
              <Icon name="note" size={18} className="text-teal-600" />
              <span className="text-[11px] font-bold tracking-wider text-slate uppercase">In this list</span>
            </div>
            <p className="mt-1.5 text-[12.5px] leading-snug text-graphite">Your own checklist. You keep it up to date yourself.</p>
          </div>
        </div>
      </div>

      {/* Status summary doubles as a filter */}
      <div className="mt-4 grid grid-cols-3 gap-2 text-center" role="group" aria-label="Filter by status">
        {KIT_STATUS.map((s) => {
          const on = filter === s.id
          const tint = s.id === 'available' ? 'bg-teal-50' : s.id === 'low' ? 'bg-champagne' : 'bg-rose-50'
          return (
            <button key={s.id} type="button" aria-pressed={on} onClick={() => setFilter(on ? null : s.id)} className={`rounded-card px-2 py-3 transition active:scale-[0.97] ${tint} ${on ? 'ring-2 ring-ink' : ''}`}>
              <div className="text-[22px] font-bold">{count(s.id)}</div>
              <div className="text-[12px] font-semibold text-graphite">{s.short}</div>
            </button>
          )
        })}
      </div>

      {/* Upcoming reminders */}
      <Section title="Upcoming reminders" action={<LinkBtn onClick={() => push('reminders')}>See all</LinkBtn>}>
        {up.length ? (
          <List>
            {up.slice(0, 2).map((r) => {
              const item = d.kit.find((k) => k.id === r.itemId)!
              return <Row key={r.id} leading={<IconTile size={36} name="reminder" />} title={item.name} desc={`${d.remindersPaused ? 'Paused · ' : ''}${fmtDate(r.date)} · ${fmtTime(r.time)}`} onClick={() => push('reminders')} />
            })}
          </List>
        ) : (
          <Card dashed>
            <div className="text-[14px] font-semibold">No upcoming reminders</div>
            <div className="mt-1 text-[13px] text-slate">Set a gentle nudge to check an item. Nothing is ever bought for you.</div>
            <div className="mt-3">
              <Btn variant="secondary" size="sm" onClick={() => push(d.kit.length ? 'reminderSetup' : 'kitEdit')}>
                {d.kit.length ? 'Set a reminder' : 'Add an item first'}
              </Btn>
            </div>
          </Card>
        )}
      </Section>

      <Section title={`Essentials (${filter ? `${items.length} of ${d.kit.length}` : d.kit.length})`}>
        {d.kit.length === 0 ? (
          <Card dashed>
            <div className="text-[16px] font-semibold">Your kit is empty</div>
            <div className="mt-1 text-[14px] leading-relaxed text-slate">Add the things you like to carry: pads, tampons, heat patches, anything you find useful.</div>
            <div className="mt-3">
              <Btn variant="secondary" onClick={() => push('kitEdit')}>
                Add your first item
              </Btn>
            </div>
          </Card>
        ) : items.length === 0 ? (
          <Card dashed>
            <div className="text-[14px] text-slate">Nothing is marked “{statusLabel(filter!)}” right now.</div>
            <div className="mt-2">
              <LinkBtn onClick={() => setFilter(null)}>Show all items</LinkBtn>
            </div>
          </Card>
        ) : (
          <div className="space-y-3">
            {items.map((k) => (
              <KitItemCard
                key={k.id}
                k={k}
                acked={acked === k.id}
                onStatus={(st) => setStatus(k.id, st)}
                onEdit={() => push('kitEdit', { id: k.id })}
                onRestock={() => (restock(k.id), ack(k.id))}
                onReminder={() => push('reminderSetup', { item: k.id })}
              />
            ))}
          </div>
        )}
      </Section>
    </Screen>
  )
}

/* ---------------- Add / edit / delete a kit item (full-screen form) ---------------- */
export function KitEditScreen({ params }: P) {
  const { d, set, pop, replace, toast, log } = useStore()
  const existing = d.kit.find((k) => k.id === params?.id)
  const [name, setName] = useState(existing?.name ?? '')
  const [category, setCategory] = useState<KitCategory>(existing?.category ?? 'Protection')
  const [qty, setQty] = useState(existing?.qty ?? 1)
  const [status, setStatus] = useState<KitStatus>(existing?.status ?? 'available')
  const [remind, setRemind] = useState(false)
  const [confirmDel, setConfirmDel] = useState(false)
  const trimmed = name.trim()
  const dup = d.kit.some((k) => k.id !== existing?.id && k.name.toLowerCase() === trimmed.toLowerCase())
  const error = !trimmed ? 'Give this item a name.' : dup ? 'That item is already in your kit.' : ''
  const itemReminder = existing ? d.reminders.find((r) => r.itemId === existing.id) : undefined

  const save = () => {
    if (existing) {
      log('kit:edited')
      set((c) => ({ ...c, kit: c.kit.map((k) => (k.id === existing.id ? { ...k, name: trimmed, category, qty, status } : k)) }))
      toast(`${trimmed} updated`)
      pop()
      return
    }
    const id = uid()
    log('kit:added')
    set((c) => ({ ...c, kit: [...c.kit, { id, name: trimmed, category, qty, status }] }))
    toast(`${trimmed} added to your kit`)
    if (remind) replace('reminderSetup', { item: id })
    else pop()
  }
  const del = () => {
    if (!existing) return
    log('kit:deleted')
    set((c) => ({ ...c, kit: c.kit.filter((k) => k.id !== existing.id), reminders: c.reminders.filter((r) => r.itemId !== existing.id) }))
    toast(`${existing.name} removed${itemReminder ? ' along with its reminder' : ''}`)
    pop()
  }
  const suggestions = SUGGESTED_ITEMS.filter((s) => !d.kit.some((k) => k.name.toLowerCase() === s.toLowerCase()))

  if (params?.id && !existing)
    return (
      <Screen header={<Header title="Edit item" onBack={pop} />}>
        <p className="text-slate">This item was removed.</p>
      </Screen>
    )

  return (
    <Screen
      header={<Header title={existing ? 'Edit item' : 'Add item'} onBack={pop} backLabel="Cancel" />}
      footer={
        <>
          <Btn onClick={save} disabled={!!error}>
            {existing ? 'Save changes' : remind ? 'Save & set reminder' : 'Save item'}
          </Btn>
          <Btn variant="secondary" onClick={pop}>
            Cancel
          </Btn>
        </>
      }
    >
      <Note>This updates your checklist only. Luna can’t tell what’s physically inside your pouch.</Note>

      <div className="mt-5">
        <Field label="Item name" value={name} onChange={(v) => setName(v.slice(0, 40))} placeholder="e.g. Pads" error={name !== '' ? error : undefined} />
      </div>
      {!existing && suggestions.length > 0 && (
        <div className="mt-3">
          <div className="text-[12px] font-bold tracking-wider text-slate uppercase">Quick picks</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <Chip
                key={s}
                label={s}
                selected={name === s}
                onClick={() => {
                  setName(s)
                  setCategory(SUGGESTED_CATEGORY[s] ?? 'Other')
                }}
              />
            ))}
          </div>
        </div>
      )}

      <div className="mt-6">
        <div className="text-[13px] font-bold text-graphite">Category</div>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Category">
          {KIT_CATEGORIES.map((c) => (
            <Chip key={c} label={c} selected={category === c} onClick={() => setCategory(c)} />
          ))}
        </div>
      </div>

      <div className="mt-6">
        <div className="text-[13px] font-bold text-graphite">How many do you usually carry?</div>
        <div className="mt-2">
          <Stepper value={qty} onChange={setQty} decLabel="Fewer" incLabel="More" />
        </div>
      </div>

      <div className="mt-6">
        <div className="text-[13px] font-bold text-graphite">Status right now</div>
        <div className="mt-2">
          <Segmented
            label="Status"
            value={status}
            onChange={setStatus}
            options={[
              { id: 'available', label: 'Available' },
              { id: 'low', label: 'Running Low' },
              { id: 'needs', label: 'Needs Restock' },
            ]}
          />
        </div>
        <p className="mt-2 text-[12px] text-slate">You set this yourself, so it’s only as current as your last update.</p>
      </div>

      <div className="mt-6">
        <div className="text-[13px] font-bold text-graphite">Restock reminder</div>
        {existing ? (
          <div className="mt-2">
            <List>
              <Row leading={<IconTile size={36} name="reminder" />} title={itemReminder ? 'Edit restock reminder' : 'Set a restock reminder'} desc={itemReminder ? undefined : 'Optional'} onClick={() => replace('reminderSetup', { item: existing.id })} right={itemReminder && <StatusLabel tone={itemReminder.enabled ? 'success' : 'warn'}>{itemReminder.enabled ? freqLabel(itemReminder) : 'Paused'}</StatusLabel>} />
            </List>
          </div>
        ) : (
          <div className="mt-2 rounded-card border-[0.75px] border-line px-4">
            <Toggle checked={remind} onChange={setRemind} label="Set a restock reminder next" desc="Opens the reminder setup after you save." />
          </div>
        )}
      </div>

      {existing && (
        <div className="mt-8">
          <Btn variant="secondary" onClick={() => setConfirmDel(true)}>
            Delete item
          </Btn>
          {confirmDel && (
            <Dialog
              title={`Remove ${existing.name}?`}
              onClose={() => setConfirmDel(false)}
              actions={
                <>
                  <Btn onClick={del}>Remove</Btn>
                  <Btn variant="secondary" onClick={() => setConfirmDel(false)}>
                    Keep
                  </Btn>
                </>
              }
            >
              {itemReminder ? 'Its restock reminder will be removed too. ' : ''}This only changes your checklist.
            </Dialog>
          )}
        </div>
      )}
    </Screen>
  )
}

/* ---------------- Restock Reminder Setup (full-screen form) ---------------- */
export function ReminderSetup({ params }: P) {
  const { d, set, pop, push, toast, log } = useStore()
  const byId = d.reminders.find((r) => r.id === params?.id)
  const initialItem = byId?.itemId ?? params?.item ?? ''
  const existingFor = (itemId: string) => d.reminders.find((r) => r.itemId === itemId)
  const seed = byId ?? (initialItem ? existingFor(initialItem) : undefined)
  const [itemId, setItemId] = useState(initialItem)
  const [freq, setFreq] = useState<Freq>(seed?.freq ?? 'monthly')
  const [customDays, setCustomDays] = useState(seed?.customDays ?? 10)
  const [date, setDate] = useState(seed?.date ?? addDays(TODAY, 7))
  const [time, setTime] = useState(seed?.time ?? '09:00')
  const [enabled, setEnabled] = useState(seed?.enabled ?? true)
  const [confirmDel, setConfirmDel] = useState(false)
  const current = existingFor(itemId)

  const pick = (id: string) => {
    setItemId(id)
    const r = existingFor(id)
    if (r) {
      setFreq(r.freq)
      setCustomDays(r.customDays)
      setDate(r.date)
      setTime(r.time)
      setEnabled(r.enabled)
    }
  }
  const dateErr = !date ? 'Choose a date.' : date < TODAY ? 'Choose today or a later date.' : ''
  const invalid = !itemId || !!dateErr || !time

  if (!d.kit.length)
    return (
      <Screen header={<Header title="Restock reminder" onBack={pop} />}>
        <Card dashed>
          <div className="text-[16px] font-semibold">Add an item first</div>
          <div className="mt-1 text-[14px] text-slate">Reminders are set for individual kit items. Your kit is empty.</div>
          <div className="mt-3">
            <Btn onClick={() => push('kitEdit')}>Add an item</Btn>
          </div>
        </Card>
      </Screen>
    )

  const save = () => {
    const base = { itemId, freq, customDays, date, time, enabled }
    log('reminder:saved')
    set((c) => {
      const ex = c.reminders.find((r) => r.itemId === itemId)
      return { ...c, reminders: ex ? c.reminders.map((r) => (r.id === ex.id ? { ...r, ...base } : r)) : [...c.reminders, { id: uid(), ...base }] }
    })
    toast(enabled ? `Reminder saved · ${itemName(d, itemId)} · ${fmtDate(date)}, ${fmtTime(time)}` : `Reminder saved but paused for ${itemName(d, itemId)}`)
    pop()
  }
  const del = () => {
    if (!current) return
    log('reminder:deleted')
    set((c) => ({ ...c, reminders: c.reminders.filter((r) => r.id !== current.id) }))
    toast('Reminder deleted')
    pop()
  }
  const fieldCls = 'mt-2 h-13 w-full rounded-control border-[0.75px] border-line bg-athena px-4 text-[15px] outline-none focus:border-teal focus:ring-1 focus:ring-teal'
  const label = freq === 'custom' ? `Every ${customDays} days` : (FREQS.find((f) => f.id === freq)?.label ?? '')
  return (
    <Screen
      header={<Header title={current ? 'Edit reminder' : 'New reminder'} onBack={pop} backLabel="Cancel" />}
      footer={
        <>
          <Btn onClick={save} disabled={invalid}>
            Save reminder
          </Btn>
          <Btn variant="secondary" onClick={pop}>
            Cancel
          </Btn>
        </>
      }
    >
      <p className="text-[14px] leading-relaxed text-slate">We’ll nudge you to check this item. Nothing is ordered or bought for you.</p>
      {d.remindersPaused && (
        <div className="mt-3">
          <Note>All reminders are currently paused in Reminder settings. You can still save this one.</Note>
        </div>
      )}

      <div className="mt-5 text-[13px] font-bold text-graphite">Kit item</div>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Kit item">
        {d.kit.map((k) => (
          <Chip key={k.id} label={`${k.name}${existingFor(k.id) ? ' •' : ''}`} selected={itemId === k.id} onClick={() => pick(k.id)} />
        ))}
      </div>
      {current && itemId && <p className="mt-2 text-[12px] text-slate">• already has a reminder. You’re editing it.</p>}

      <div className="mt-6 text-[13px] font-bold text-graphite">How often?</div>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Frequency">
        {FREQS.map((f) => (
          <Chip
            key={f.id}
            label={f.label}
            selected={freq === f.id}
            onClick={() => {
              setFreq(f.id)
              if (!current) setDate(addDays(TODAY, f.id === 'custom' ? customDays : { weekly: 7, biweekly: 14, monthly: 30 }[f.id]))
            }}
          />
        ))}
      </div>
      {freq === 'custom' && (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-card border-[0.75px] border-line bg-athena p-3">
          <span className="text-[14px] font-semibold">Repeat every</span>
          <Stepper
            value={customDays}
            min={1}
            max={90}
            decLabel="Fewer days"
            incLabel="More days"
            format={(v) => `${v} ${v === 1 ? 'day' : 'days'}`}
            onChange={(v) => {
              setCustomDays(v)
              if (!current) setDate(addDays(TODAY, v))
            }}
          />
        </div>
      )}

      <div className="mt-6 grid grid-cols-2 gap-3">
        <label className="block">
          <span className="text-[13px] font-bold text-graphite">Next reminder date</span>
          <input type="date" value={date} min={TODAY} onChange={(e) => setDate(e.target.value)} className={fieldCls} />
        </label>
        <label className="block">
          <span className="text-[13px] font-bold text-graphite">Time</span>
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={fieldCls} />
        </label>
      </div>
      {dateErr && <p className="mt-1.5 text-[12px] text-burgundy">{dateErr}</p>}

      <div className="mt-4 rounded-card border-[0.75px] border-line px-4">
        <Toggle checked={enabled} onChange={setEnabled} label="Notification" desc={enabled ? 'You’ll get a reminder at this date and time.' : 'Saved, but paused. You won’t be reminded.'} />
      </div>

      {/* Summary */}
      <section aria-label="Reminder summary" className="mt-6 rounded-card bg-champagne/60 p-4">
        <div className="text-[12px] font-bold tracking-wider text-slate uppercase">Summary</div>
        {itemId ? (
          <>
            <div className="mt-2 text-[16px] font-bold">{itemName(d, itemId)}</div>
            <dl className="mt-2 space-y-1.5 text-[13.5px]">
              <div className="flex justify-between gap-3">
                <dt className="text-graphite">Repeats</dt>
                <dd className="font-bold">{label}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-graphite">Next reminder</dt>
                <dd className="text-right font-bold">{date && time ? `${fmtDate(date)} at ${fmtTime(time)}` : '—'}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-graphite">Notification</dt>
                <dd className="font-bold">{enabled ? 'On' : 'Paused'}</dd>
              </div>
            </dl>
          </>
        ) : (
          <p className="mt-2 text-[13px] text-graphite">Choose a kit item to see your reminder summary.</p>
        )}
        <p className="mt-3 text-[12px] leading-snug text-graphite">Reminders are simulated in this prototype. They don’t send real push notifications.</p>
      </section>

      {current && (
        <div className="mt-8">
          <Btn variant="secondary" onClick={() => setConfirmDel(true)}>
            Delete reminder
          </Btn>
          {confirmDel && (
            <Dialog
              title="Delete this reminder?"
              onClose={() => setConfirmDel(false)}
              actions={
                <>
                  <Btn onClick={del}>Delete</Btn>
                  <Btn variant="secondary" onClick={() => setConfirmDel(false)}>
                    Keep
                  </Btn>
                </>
              }
            >
              The item stays in your kit.
            </Dialog>
          )}
        </div>
      )}
    </Screen>
  )
}

/* ---------------- Upcoming Reminders ---------------- */
export function RemindersScreen() {
  const { d, set, push, pop, setNotifOpen, toast } = useStore()
  const up = upcomingReminders(d)
  const off = d.reminders.filter((r) => !r.enabled && d.kit.some((k) => k.id === r.itemId))
  return (
    <Screen
      header={<Header title="Restock reminders" onBack={pop} right={<HeaderAction onClick={() => push('reminderSettings')}>Settings</HeaderAction>} />}
      footer={
        <>
          <Btn onClick={() => push('reminderSetup')}>Add a reminder</Btn>
          <Btn variant="ghost" onClick={() => setNotifOpen(true)}>
            Preview a reminder notification
          </Btn>
        </>
      }
    >
      <Title sub="Gentle nudges to check your essentials. Nothing is bought automatically.">Upcoming</Title>

      {d.remindersPaused && (
        <div className="mt-4 rounded-card bg-champagne p-4">
          <StatusLabel tone="warn">Paused</StatusLabel>
          <div className="mt-2 text-[15px] font-semibold">All reminders are paused</div>
          <div className="mt-1 text-[13px] text-graphite">Your settings are kept. Nothing will remind you until you resume.</div>
          <div className="mt-3">
            <Btn size="sm" onClick={() => (set((c) => ({ ...c, remindersPaused: false })), toast('Reminders resumed'))}>
              Resume reminders
            </Btn>
          </div>
        </div>
      )}

      <div className="mt-5 space-y-3">
        {up.length === 0 && (
          <Card dashed>
            <div className="text-[16px] font-semibold">No upcoming reminders</div>
            <div className="mt-1 text-[14px] text-slate">Add a reminder for an item in your kit and it will show up here.</div>
          </Card>
        )}
        {up.map((r) => (
          <ReminderCard key={r.id} r={r} />
        ))}
      </div>

      {off.length > 0 && (
        <Section title="Paused reminders">
          <div className="space-y-3">
            {off.map((r) => (
              <ReminderCard key={r.id} r={r} />
            ))}
          </div>
        </Section>
      )}
    </Screen>
  )
}

/* ---------------- Reminder settings (Profile → Restock Reminders) ---------------- */
export function ReminderSettings() {
  const { d, set, pop, push, toast, setNotifOpen, log } = useStore()
  const [confirmAll, setConfirmAll] = useState(false)
  const anyOn = d.reminders.some((r) => r.enabled)
  const all = d.reminders.filter((r) => d.kit.some((k) => k.id === r.itemId)).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  return (
    <Screen header={<Header title="Restock reminders" onBack={pop} />}>
      <Title sub="View and manage every reminder here. Changes also show up in My Kit.">Your reminders</Title>

      <div className="mt-4 rounded-card border-[0.75px] border-line px-4">
        <Toggle
          checked={d.remindersPaused}
          onChange={(v) => {
            log(v ? 'reminder:paused' : 'reminder:resumed')
            set((c) => ({ ...c, remindersPaused: v }))
            toast(v ? 'All reminders paused' : 'Reminders resumed')
          }}
          label="Pause all reminders"
          desc="Keeps every setting. Resume any time."
        />
      </div>

      <div className="mt-3">
        <Note>Reminders are simulated in this prototype. They’re previews, not real push notifications.</Note>
      </div>

      <Section title={`Scheduled (${all.length})`}>
        {all.length === 0 ? (
          <Card dashed>
            <div className="text-[15px] font-semibold">No reminders yet</div>
            <div className="mt-1 text-[13px] text-slate">Set one for any item in your kit.</div>
          </Card>
        ) : (
          <div className="space-y-3">
            {all.map((r) => (
              <ReminderCard key={r.id} r={r} />
            ))}
          </div>
        )}
      </Section>

      <div className="mt-5 space-y-2">
        <Btn onClick={() => push('reminderSetup')}>Add a reminder</Btn>
        <Btn variant="secondary" onClick={() => push('reminders')}>
          View upcoming reminders
        </Btn>
        <Btn variant="secondary" onClick={() => setNotifOpen(true)}>
          Preview a reminder notification
        </Btn>
      </div>

      <Section title="Disable">
        <Btn variant="secondary" disabled={!anyOn} onClick={() => setConfirmAll(true)}>
          {anyOn ? 'Pause every reminder' : 'All reminders are paused'}
        </Btn>
        {confirmAll && (
          <Dialog
            title="Pause every reminder?"
            onClose={() => setConfirmAll(false)}
            actions={
              <>
                <Btn
                  onClick={() => {
                    log('reminder:disabledAll')
                    set((c) => ({ ...c, reminders: c.reminders.map((r) => ({ ...r, enabled: false })) }))
                    setConfirmAll(false)
                    toast('All reminders paused')
                  }}
                >
                  Pause all
                </Btn>
                <Btn variant="secondary" onClick={() => setConfirmAll(false)}>
                  Cancel
                </Btn>
              </>
            }
          >
            Your items stay in My Kit. You can resume reminders one by one.
          </Dialog>
        )}
      </Section>
    </Screen>
  )
}

/* ---------------- Simulated restock notification (prototype only: not a real device notification) ---------------- */
export function RestockNotification() {
  const { d, set, notifOpen, setNotifOpen, openKit, toast, log } = useStore()
  if (!notifOpen) return null
  const first = upcomingReminders(d)[0]
  return (
    <div className="on-dark absolute inset-0 z-40 flex flex-col bg-plum/70 px-4 pt-14" role="dialog" aria-label="Restock reminder notification">
      <div className="text-center text-[11px] font-bold tracking-widest text-athena uppercase">Simulated notification · not a real push</div>
      <div className="luna-rise mt-2 rounded-card bg-athena p-4 shadow-float">
        <div className="flex items-center gap-2 text-[12px] text-slate">
          <span className="grid size-6 place-items-center rounded-control bg-lavender">
            <LunaMark size={16} className="brightness-0 invert" />
          </span>
          <span className="flex-1 font-semibold">Luna · now</span>
        </div>
        <div className="mt-3 text-[15px] leading-snug font-semibold">Your care pouch might need a refill. Want to check your essentials?</div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Btn
            size="sm"
            onClick={() => {
              log('reminder:notification:view')
              setNotifOpen(false)
              openKit()
            }}
            className="w-full"
          >
            View My Kit
          </Btn>
          <Btn
            size="sm"
            variant="secondary"
            onClick={() => {
              log('reminder:notification:later')
              setNotifOpen(false)
              if (first) set((c) => ({ ...c, reminders: c.reminders.map((r) => (r.id === first.id ? { ...r, date: addDays(r.date < TODAY ? TODAY : r.date, 1) } : r)) }))
              toast('Okay. We’ll remind you again tomorrow')
            }}
            className="w-full"
          >
            Remind Me Later
          </Btn>
        </div>
      </div>
      <button type="button" onClick={() => setNotifOpen(false)} className="t-link mt-3 min-h-11 self-center rounded-control px-4 text-[14px] !text-athena">
        Dismiss
      </button>
    </div>
  )
}
