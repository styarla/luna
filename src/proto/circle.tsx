import { useEffect, useState } from 'react'
import { FLOWERS, FRIEND_COMFORTS, PRESET_ASKS, uid, type Data, type FlowerName, type Gesture, type GestureKind, type Member } from './data'
import { useStore } from './store'
import { Avatar, Btn, Card, Check, Chevron, Chip, Dialog, Field, FlowerSprig, Glyph, Letter, Header, HeaderAction, Icon, LinkBtn, List, Note, Radio, Row, Screen, Section, StatusLabel, Steps, Title, Toggle, type FlowerColor } from './ui'

type P = { params?: Record<string, string> }
const first = (name: string) => name.split(' ')[0]
const KIND_LABEL: Record<GestureKind, string> = { flower: 'sent you flowers', note: 'wrote you a note', comfort: 'sent a comforting message' }
const alerts = (d: Data, g: Gesture) => d.notifications.encouragement && !d.circleSettings.quiet && !d.members.find((m) => m.id === g.fromId)?.muted

/**
 * Gift flowers reuse the three flower illustrations from the design file (purple, burgundy, teal).
 * With only three illustrations, the six gifts are told apart by colour and composition
 * (single stem, pair, or bouquet) plus their name and meaning: a consistent placeholder set.
 */
const FLOWER_COLOR: Record<string, FlowerColor> = { Daisy: 'purple', Tulip: 'burgundy', Sunflower: 'teal', Lavender: 'purple', Rose: 'burgundy' }
const PAIRED = new Set(['Lavender', 'Rose'])
/** The sprig artwork is drawn lying on its side, so each one is turned -90deg (plus any lean) to stand upright, centred at (x%, y%). */
const upright = (x: number, y: number, lean = 0): React.CSSProperties => ({ left: `${x}%`, top: `${y}%`, transform: `translate(-50%, -50%) rotate(${-90 + lean}deg)` })
export function Flower({ size = 56, variant = 'Daisy' }: { size?: number; variant?: string }) {
  const w = size * 1.05
  const box = { width: size, height: size }
  if (variant === 'Mixed Bouquet')
    return (
      <span role="img" aria-label="Mixed Bouquet" className="relative inline-block shrink-0" style={box}>
        <FlowerSprig color="burgundy" size={w * 0.8} className="absolute" style={upright(30, 55, -28)} />
        <FlowerSprig color="teal" size={w * 0.8} className="absolute" style={upright(70, 55, 28)} />
        <FlowerSprig color="purple" size={w * 0.9} className="absolute" style={upright(50, 48)} />
      </span>
    )
  const color = FLOWER_COLOR[variant] ?? 'purple'
  if (PAIRED.has(variant))
    return (
      <span role="img" aria-label={variant} className="relative inline-block shrink-0" style={box}>
        <FlowerSprig color={color} size={w * 0.85} className="absolute" style={upright(34, 52, -22)} />
        <FlowerSprig color={color} size={w * 0.85} className="absolute" style={upright(66, 52, 18)} />
      </span>
    )
  return (
    <span role="img" aria-label={variant} className="relative inline-block shrink-0" style={box}>
      <FlowerSprig color={color} size={w} className="absolute" style={upright(50, 50)} />
    </span>
  )
}

function GestureIcon({ g, size = 44 }: { g: Pick<Gesture, 'kind' | 'flower'>; size?: number }) {
  return (
    <div className="grid shrink-0 place-items-center rounded-full bg-champagne" style={{ width: size, height: size }}>
      {g.kind === 'flower' ? <Flower size={size * 0.7} variant={g.flower} /> : <Icon name={g.kind === 'note' ? 'note' : 'circle'} size={size * 0.5} className="text-midnight" />}
    </div>
  )
}

function Badge({ children, dashed }: { children: string; dashed?: boolean }) {
  return <StatusLabel tone={dashed ? 'warn' : 'neutral'}>{children}</StatusLabel>
}

function PrivacyList({ name }: { name: string }) {
  return (
    <div className="rounded-card border-[0.75px] border-line p-4 text-[14px]">
      <h3 className="text-[15px]">What {name} can see</h3>
      <ul className="mt-2 space-y-1.5">
        <li className="flex gap-2">
          <Check className="mt-0.5" /> Messages you choose to send, and your first name
        </li>
        {['Check-ins or how you rated your discomfort', 'Reflections', 'Kit contents, location or pouch use'].map((t) => (
          <li key={t} className="flex gap-2 text-slate">
            <span className="w-4 text-center text-burgundy">×</span> {t}
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ---------------- Screen 1: My Circle (same screen for app tab, Home, and keychain buddy) ---------------- */
export function CircleScreen({ onBack }: { onBack?: () => void }) {
  const { d, set, push, surface, log } = useStore()
  useEffect(() => {
    log(`circle:opened:${surface}`)
  }, [log, surface])
  const active = d.members.filter((m) => m.status === 'active')
  const unread = d.gestures.filter((g) => !g.read && alerts(d, g))
  const garden = d.gestures.filter((g) => g.kind === 'flower' && g.gardenSaved)
  const flowers = d.gestures.filter((g) => g.kind === 'flower')
  const messages = d.gestures.filter((g) => g.kind !== 'flower')
  const markRead = (id: string) => set((c) => ({ ...c, gestures: c.gestures.map((g) => (g.id === id ? { ...g, read: true } : g)) }))
  return (
    <Screen header={<Header title="My Circle" onBack={onBack} right={<HeaderAction onClick={() => push('circleSettings')}>Settings</HeaderAction>} />}>
      {surface === 'keychain' && (
        <span className="mb-3 inline-flex items-center gap-2 rounded-pill bg-rose-50 px-3 py-1.5 text-[12px] font-bold text-lavender-600">
          <Glyph size={14} /> From {d.buddyName}
        </span>
      )}
      <h2 className="text-[22px] leading-tight">Your private support space</h2>
      <p className="mt-2 text-[14px] leading-relaxed text-slate">Only people you add. They see only what you choose to send.</p>

      {unread.length > 0 && (
        <div className="mt-5 space-y-2" aria-live="polite">
          {unread.map((g) => (
            <div key={g.id} className="rounded-card bg-teal-50 p-4">
              <div className="flex items-center gap-3">
                <GestureIcon g={g} size={40} />
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-bold tracking-wider text-teal-600 uppercase">New · {g.when}</div>
                  <div className="text-[15px] font-semibold">
                    {d.circleSettings.previews ? (g.kind === 'flower' ? `${first(g.fromName)} sent you flowers!` : `${first(g.fromName)} ${KIND_LABEL[g.kind]}`) : 'New support from your circle'}
                  </div>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Btn onClick={() => push('gesture', { id: g.id })} size="sm" className="w-full">
                  View
                </Btn>
                <Btn variant="secondary" onClick={() => markRead(g.id)} size="sm" className="w-full">
                  Dismiss
                </Btn>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-5">
        <Btn onClick={() => push('request')} disabled={!active.length} icon="arrow">
          Request support
        </Btn>
        {!active.length && <p className="mt-2 text-center text-[13px] text-slate">Add a trusted friend first.</p>}
      </div>

      <Section title={`Trusted friends (${d.members.length})`} action={<LinkBtn onClick={() => push('invite')}>Add</LinkBtn>}>
        <div className="space-y-3">
          {d.members.map((m) => (
            <ContactCard key={m.id} m={m} />
          ))}
          <button type="button" onClick={() => push('invite')} className="flex min-h-14 w-full items-center justify-center gap-2 rounded-chip border border-dashed border-line text-[12px] font-bold tracking-wide text-graphite uppercase transition active:bg-champagne/40">
            + Add trusted friend
          </button>
        </div>
      </Section>

      <Section title="Recent supportive messages">
        {messages.length ? (
          <div className="space-y-2">
            {messages.map((g) => (
              <button key={g.id} type="button" onClick={() => push('gesture', { id: g.id })} className="flex w-full items-start gap-3 rounded-control border-[0.75px] border-line bg-athena p-3.5 text-left transition active:bg-champagne/40">
                <Avatar name={g.fromName} size={40} />
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-2 text-[13px] text-slate">
                    <span className="truncate font-bold text-ink">{g.fromName}</span>
                    <span className="shrink-0">{g.when}</span>
                  </div>
                  <div className="text-[12.5px] text-slate">{KIND_LABEL[g.kind]}</div>
                  {g.text && <div className="t-message mt-1 line-clamp-2">“{g.text}”</div>}
                  {g.ack && <div className="mt-1.5 text-[12px] text-slate">{g.ack === 'thanks' ? 'You said thanks' : 'You sent a heart'}</div>}
                </div>
                {!g.read && <StatusLabel tone="info">New</StatusLabel>}
              </button>
            ))}
          </div>
        ) : (
          <Card dashed>
            <div className="text-[14px] text-slate">Kind notes and messages from your circle will appear here.</div>
          </Card>
        )}
      </Section>

      <Section title="Flowers for you" action={<LinkBtn onClick={() => push('garden')}>My Garden</LinkBtn>}>
        {flowers.length ? (
          <div className="grid grid-cols-3 gap-2">
            {flowers.slice(0, 3).map((g) => (
              <button key={g.id} type="button" onClick={() => push('gesture', { id: g.id })} className="relative flex flex-col items-center rounded-card bg-rose-50 px-2 pt-4 pb-3 text-center transition active:bg-rose-100">
                {!g.read && (
                  <span className="absolute top-2 right-2">
                    <StatusLabel tone="info">New</StatusLabel>
                  </span>
                )}
                <Flower size={52} variant={g.flower} />
                <span className="mt-2 text-[13px] font-bold">{g.flower}</span>
                <span className="text-[12px] text-slate">from {first(g.fromName)}</span>
              </button>
            ))}
          </div>
        ) : (
          <Card dashed>
            <div className="text-[14px] text-slate">Flowers your friends send will appear here. They’re gifts, never a score.</div>
          </Card>
        )}
        <button type="button" onClick={() => push('garden')} className="mt-3 flex min-h-14 w-full items-center gap-3 rounded-card border-[0.75px] border-line bg-athena px-4 py-3 text-left transition active:bg-champagne/40">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-champagne">
            <Flower size={30} variant="Daisy" />
          </span>
          <span className="flex-1">
            <span className="block text-[15px] font-semibold">My Garden</span>
            <span className="block text-[12.5px] text-slate">{garden.length ? `${garden.length} saved ${garden.length === 1 ? 'flower' : 'flowers'}, private to you` : 'Your private flower collection'}</span>
          </span>
          <Chevron className="text-slate" />
        </button>
      </Section>

      {d.requests.length > 0 && (
        <Section title="Support requests you’ve sent">
          <div className="space-y-2">
            {d.requests.map((r) => {
              const m = d.members.find((x) => x.id === r.toId)
              return (
                <div key={r.id} className="rounded-card border-[0.75px] border-line p-4">
                  <div className="flex items-center justify-between text-[13px] text-slate">
                    <span>To {m?.name ?? 'Removed contact'}</span>
                    <Badge dashed={r.status === 'sent'}>{r.status === 'sent' ? 'Waiting for a reply' : 'They replied'}</Badge>
                  </div>
                  <div className="t-message mt-1">“{r.text}”</div>
                  <div className="mt-1 text-[12px] text-slate">{r.when}</div>
                </div>
              )
            })}
          </div>
        </Section>
      )}

      <Section title="Settings">
        <List>
          <Row title="Contact & notification settings" desc={d.circleSettings.quiet ? 'Quiet mode on' : d.notifications.encouragement ? 'Alerts on' : 'Alerts off'} onClick={() => push('circleSettings')} />
        </List>
      </Section>
    </Screen>
  )
}

/** Close friend card: photo or initials, name + relation, request / manage actions. */
function ContactCard({ m }: { m: Member }) {
  const { push } = useStore()
  const pending = m.status === 'pending'
  return (
    <div className="rounded-chip border-[0.75px] border-line bg-athena p-4">
      <div className="flex items-center gap-3">
        <Avatar name={m.name} size={48} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] font-bold tracking-wide uppercase">{m.name}</div>
          <div className="text-[13px] text-slate">{m.relation}</div>
        </div>
        <div className="flex flex-col items-end gap-1">
          {pending && <Badge dashed>Invite pending</Badge>}
          {m.muted && <Badge>Muted</Badge>}
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Btn onClick={() => push('request', { to: m.id })} disabled={pending} size="sm" className="w-full">
          Request support
        </Btn>
        <Btn variant="secondary" onClick={() => push('member', { id: m.id })} size="sm" className="w-full">
          Manage
        </Btn>
      </div>
    </div>
  )
}

/* ---------------- Screen 2: Request support → confirm → sent ---------------- */
export function RequestFlow({ params }: P) {
  const { d, set, pop, toast, scheduleAutoReply, log, surface } = useStore()
  const active = d.members.filter((m) => m.status === 'active')
  const [toId, setToId] = useState<string | null>(params?.to ?? null)
  const [step, setStep] = useState<'contact' | 'message' | 'confirm' | 'sent'>(params?.to ? 'message' : 'contact')
  const [preset, setPreset] = useState<string | null>(null)
  const [text, setText] = useState('')
  const [confirmSend, setConfirmSend] = useState(false)
  const m = d.members.find((x) => x.id === toId)
  const stepIdx = { contact: 0, message: 1, confirm: 2, sent: 3 }[step]

  useEffect(() => {
    if (step === 'confirm') log(`request:confirm:${surface}`)
  }, [step, surface, log])
  const cancel = () => {
    log('request:cancelled')
    pop()
    toast('Not sent — nothing was shared')
  }
  const send = () => {
    if (!m) return
    const id = uid()
    set((c) => ({ ...c, requests: [{ id, toId: m.id, text: text.trim(), when: 'Just now', status: 'sent' }, ...c.requests] }))
    log(`request:sent:${surface}`)
    setStep('sent')
    scheduleAutoReply(id)
  }

  if (step === 'contact')
    return (
      <Screen header={<Header title="Request support" onBack={pop} backLabel="Cancel" />} footer={<Btn onClick={() => setStep('message')} disabled={!m}>Next</Btn>}>
        <Steps step={stepIdx} total={3} />
        <h2 className="mt-6 text-[22px] leading-tight">Who would you like to reach out to?</h2>
        <div className="mt-5 space-y-2">
          {d.members.map((x) => {
            const sel = toId === x.id
            const disabled = x.status !== 'active'
            return (
              <button
                key={x.id}
                type="button"
                disabled={disabled}
                aria-pressed={sel}
                onClick={() => setToId(x.id)}
                className={`flex min-h-16 w-full items-center gap-3 rounded-card border px-4 py-3 text-left disabled:opacity-40 ${sel ? 'border-teal bg-champagne/50 ring-1 ring-teal' : 'border-line bg-athena'}`}
              >
                <Avatar name={x.name} />
                <div className="flex-1">
                  <div className="text-[16px] font-semibold">{x.name}</div>
                  <div className="text-[13px] text-slate">{disabled ? 'Invite pending' : x.relation}</div>
                </div>
                <Radio on={sel} />
              </button>
            )
          })}
        </div>
        {!active.length && <p className="mt-4 text-[14px] text-slate">No active contacts yet.</p>}
      </Screen>
    )

  if (step === 'message' && m)
    return (
      <Screen
        header={<Header title="Request support" onBack={() => (params?.to ? pop() : setStep('contact'))} backLabel={params?.to ? 'Cancel' : 'Back'} />}
        footer={<Btn onClick={() => setStep('confirm')} disabled={!text.trim()}>Review before sending</Btn>}
      >
        <Steps step={stepIdx} total={3} />
        <div className="mt-6 flex items-center gap-3">
          <Avatar name={m.name} />
          <div className="text-[14px] text-slate">
            To <span className="font-semibold text-ink">{m.name}</span>
          </div>
        </div>
        <h2 className="mt-4 text-[22px] leading-tight">Choose a message</h2>
        <div className="mt-4 space-y-2">
          {PRESET_ASKS.map((p) => {
            const sel = preset === p
            return (
              <button
                key={p}
                type="button"
                aria-pressed={sel}
                onClick={() => (setPreset(p), setText(p))}
                className={`flex min-h-14 w-full items-center gap-3 rounded-card border px-4 py-3 text-left text-[15px] ${sel ? 'border-teal bg-champagne/50 ring-1 ring-teal' : 'border-line bg-athena'}`}
              >
                <Radio on={sel} />
                {p}
              </button>
            )
          })}
        </div>
        <div className="mt-5">
          <Field label="Edit your message" value={text} onChange={(v) => setText(v.slice(0, 200))} placeholder="Pick a message above or write your own" multiline />
          <div className="mt-1 text-right text-[12px] text-slate">{text.length}/200</div>
        </div>
      </Screen>
    )

  if (step === 'confirm' && m)
    return (
      <Screen
        header={<Header title="Confirm" onBack={() => setStep('message')} backLabel="Edit" />}
        footer={
          <>
            <Btn onClick={() => setConfirmSend(true)}>Send</Btn>
            <Btn variant="secondary" onClick={cancel}>
              Cancel
            </Btn>
          </>
        }
      >
        <Steps step={stepIdx} total={3} />
        <h2 className="mt-6 text-[22px] leading-tight">Check before sending</h2>
        <p className="mt-2 text-[14px] text-slate">This is exactly what {first(m.name)} will see. Nothing is sent until you confirm.</p>
        <div className="mt-5 text-[12px] font-bold tracking-wider text-slate uppercase">Recipient</div>
        <div className="mt-2 flex items-center gap-3 rounded-card border-[0.75px] border-line bg-athena p-4">
          <Avatar name={m.name} size={48} />
          <div>
            <div className="text-[16px] font-semibold">{m.name}</div>
            <div className="text-[13px] text-slate">{m.relation} · in-app (simulated)</div>
          </div>
        </div>
        <div className="mt-5 text-[12px] font-bold tracking-wider text-slate uppercase">Preview</div>
        <div className="mt-2 rounded-card bg-champagne/40 p-4">
          <div className="text-[12px] text-slate">{first(m.name)} sees:</div>
          <div className="mt-2 flex items-end gap-2">
            <Avatar name={d.profile.name || 'Me'} me size={32} />
            <div className="t-message max-w-[85%] rounded-card rounded-bl-none bg-athena px-4 py-3 text-[15px]">“{text.trim()}”</div>
          </div>
          <div className="mt-2 pl-10 text-[12px] text-slate">From {d.profile.name || 'you'}</div>
        </div>
        <div className="mt-5">
          <PrivacyList name={first(m.name)} />
        </div>
        {confirmSend && (
          <Dialog
            title={`Send this to ${first(m.name)}?`}
            onClose={() => setConfirmSend(false)}
            actions={
              <>
                <Btn
                  onClick={() => {
                    setConfirmSend(false)
                    send()
                  }}
                >
                  Send message
                </Btn>
                <Btn variant="secondary" onClick={() => setConfirmSend(false)}>
                  Go back
                </Btn>
              </>
            }
          >
            {first(m.name)} will see your first name and this message only. Your check-ins, reflections, kit and pouch activity stay private.
          </Dialog>
        )}
      </Screen>
    )

  if (step === 'sent' && m)
    return (
      <Screen header={<Header title="Sent" right={<HeaderAction onClick={pop}>Done</HeaderAction>} />}>
        <div className="flex flex-col items-center pt-6 text-center">
          <span className="luna-splash grid size-20 place-items-center rounded-full bg-teal-50 text-teal-600">
            <Check className="scale-[2]" />
          </span>
          <h2 className="mt-5 text-[22px]">Sent to {first(m.name)}</h2>
          <p className="mt-2 text-[15px] text-slate">They’ll see only your message. Any reply will appear in My Circle.</p>
        </div>
        <div className="mt-8 space-y-2">
          <Btn onClick={pop}>Back to My Circle</Btn>
        </div>
      </Screen>
    )

  return (
    <Screen header={<Header onBack={pop} />}>
      <p className="text-slate">This contact is no longer in your circle.</p>
    </Screen>
  )
}

/* ---------------- Contact management ---------------- */
export function MemberScreen({ params }: P) {
  const { d, set, pop, push, toast } = useStore()
  const m = d.members.find((x) => x.id === params?.id)
  const [confirm, setConfirm] = useState(false)
  if (!m)
    return (
      <Screen header={<Header onBack={pop} />}>
        <p className="text-slate">This contact was removed.</p>
      </Screen>
    )
  const upd = (patch: Partial<Member>) => set((cur) => ({ ...cur, members: cur.members.map((x) => (x.id === m.id ? { ...x, ...patch } : x)) }))
  const name = first(m.name)
  return (
    <Screen header={<Header title="Trusted person" onBack={pop} />}>
      <div className="flex flex-col items-center text-center">
        <Avatar name={m.name} size={84} />
        <div className="mt-3 text-[20px] font-bold">{m.name}</div>
        <div className="text-[14px] text-slate">
          {m.relation} · {m.status === 'pending' ? `Invite pending (${m.via.toLowerCase()})` : 'In your circle'}
        </div>
      </div>
      {m.status === 'pending' ? (
        <div className="mt-6 space-y-2">
          <Btn variant="secondary" onClick={() => toast(`Invite re-sent to ${name} (simulated)`)}>
            Resend invite
          </Btn>
        </div>
      ) : (
        <div className="mt-6">
          <Btn onClick={() => push('request', { to: m.id })}>Request support from {name}</Btn>
        </div>
      )}
      <Section title="Notifications & permissions">
        <div className="divide-y divide-fog rounded-card border-[0.75px] border-line px-4">
          <Toggle checked={m.muted} onChange={(muted) => (upd({ muted }), toast(muted ? `${name} muted` : `${name} unmuted`))} label={`Mute ${name}`} desc="Their gestures still arrive in My Circle, without alerts." />
          <Toggle checked={m.canMessage} onChange={(canMessage) => upd({ canMessage })} label={`Allow ${name} to send me gestures`} desc="Flowers, notes and comforting messages." />
        </div>
      </Section>
      <div className="mt-4">
        <PrivacyList name={name} />
      </div>
      <div className="mt-8">
        <Btn variant="secondary" onClick={() => setConfirm(true)}>
          Remove from circle
        </Btn>
        {confirm && (
          <Dialog
            title={`Remove ${name} from your circle?`}
            onClose={() => setConfirm(false)}
            actions={
              <>
                <Btn
                onClick={() => {
                  set((cur) => ({ ...cur, members: cur.members.filter((x) => x.id !== m.id) }))
                  toast(`${name} removed`)
                  pop()
                }}
              >
                Remove
              </Btn>
                <Btn variant="secondary" onClick={() => setConfirm(false)}>
                  Cancel
                </Btn>
              </>
            }
          >
            They won’t be notified and can no longer receive your requests.
          </Dialog>
        )}
      </div>
    </Screen>
  )
}

export function InviteScreen() {
  const { set, pop, toast } = useStore()
  const [name, setName] = useState('')
  const [relation, setRelation] = useState('Friend')
  const [via, setVia] = useState('Text message')
  const add = () => {
    set((cur) => ({ ...cur, members: [...cur.members, { id: uid(), name: name.trim(), relation, status: 'pending', canMessage: true, muted: false, via }] }))
    toast(`Invite sent to ${first(name.trim())} (simulated)`)
    pop()
  }
  return (
    <Screen header={<Header title="Add trusted friend" onBack={pop} backLabel="Cancel" />} footer={<Btn onClick={add} disabled={!name.trim()}>Send invite</Btn>}>
      <p className="text-[15px] leading-relaxed text-slate">Pick someone you trust. You can remove them any time.</p>
      <div className="mt-6 space-y-6">
        <Field label="Their name" value={name} onChange={setName} placeholder="e.g. Casey Morgan" />
        <div>
          <div className="text-[13px] font-bold text-graphite">Relationship</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {['Friend', 'Partner', 'Family', 'Roommate', 'Other'].map((r) => (
              <Chip key={r} label={r} selected={relation === r} onClick={() => setRelation(r)} />
            ))}
          </div>
        </div>
        <div>
          <div className="text-[13px] font-bold text-graphite">Send invite by (simulated)</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {['Text message', 'Copy link', 'Email'].map((r) => (
              <Chip key={r} label={r} selected={via === r} onClick={() => setVia(r)} />
            ))}
          </div>
        </div>
        <PrivacyList name={name.trim() ? first(name.trim()) : 'they'} />
      </div>
    </Screen>
  )
}

export function CircleSettings() {
  const { d, set, pop } = useStore()
  const cs = d.circleSettings
  const updCs = (p: Partial<typeof cs>) => set((c) => ({ ...c, circleSettings: { ...c.circleSettings, ...p } }))
  return (
    <Screen header={<Header title="Circle settings" onBack={pop} />}>
      <Section title="Notifications" className="!mt-0">
        <div className="divide-y divide-fog rounded-card border-[0.75px] border-line px-4">
          <Toggle checked={d.notifications.encouragement} onChange={(encouragement) => set((c) => ({ ...c, notifications: { ...c.notifications, encouragement } }))} label="Support alerts" desc="Show in-app cards when someone sends support." />
          <Toggle checked={cs.quiet} onChange={(quiet) => updCs({ quiet })} label="Quiet mode" desc="Pause all circle alerts. Gestures still arrive here." />
          <Toggle checked={cs.previews} onChange={(previews) => updCs({ previews })} label="Show who sent it" desc="Off: alerts just say “New support from your circle”." />
        </div>
      </Section>
      <Section title="Mute individual contacts">
        {d.members.length ? (
          <div className="divide-y divide-fog rounded-card border-[0.75px] border-line px-4">
            {d.members.map((m) => (
              <Toggle key={m.id} checked={m.muted} onChange={(muted) => set((c) => ({ ...c, members: c.members.map((x) => (x.id === m.id ? { ...x, muted } : x)) }))} label={`Mute ${m.name}`} desc={m.relation} />
            ))}
          </div>
        ) : (
          <Card dashed>
            <div className="text-[14px] text-slate">No contacts yet.</div>
          </Card>
        )}
      </Section>
      <Section title="Privacy">
        <PrivacyList name="your circle" />
        <div className="mt-3">
          <Note>Requests are only sent after you review and confirm them. Check-ins and reflections are never sent. No real SMS or push notifications in this prototype.</Note>
        </div>
      </Section>
    </Screen>
  )
}

/* ---------------- Screen 4: Receiving support ---------------- */
export function GestureScreen({ params }: P) {
  const { d, set, pop, toast } = useStore()
  const g = d.gestures.find((x) => x.id === params?.id)
  useEffect(() => {
    if (g && !g.read) set((c) => ({ ...c, gestures: c.gestures.map((x) => (x.id === g.id ? { ...x, read: true } : x)) }))
  }, [g, set])
  if (!g)
    return (
      <Screen header={<Header onBack={pop} />}>
        <p className="text-slate">Not found.</p>
      </Screen>
    )
  const req = d.requests.find((r) => r.id === g.requestId)
  const ack = (a: 'thanks' | 'heart') => {
    set((c) => ({ ...c, gestures: c.gestures.map((x) => (x.id === g.id ? { ...x, ack: x.ack === a ? null : a } : x)) }))
    if (g.ack !== a) toast(`${a === 'thanks' ? 'Thanks' : 'A heart'} sent to ${first(g.fromName)} (simulated)`)
  }
  const saveFlower = () => {
    set((c) => ({ ...c, gestures: c.gestures.map((x) => (x.id === g.id ? { ...x, gardenSaved: true } : x)) }))
    toast(`${g.flower ?? 'Flower'} saved to My Garden`)
  }
  const [confirmRemove, setConfirmRemove] = useState(false)
  const removeFlower = () => {
    set((c) => ({ ...c, gestures: c.gestures.map((x) => (x.id === g.id ? { ...x, gardenSaved: false } : x)) }))
    toast('Removed from My Garden')
    pop()
  }
  return (
    <Screen header={<Header title={g.kind === 'flower' ? 'Flowers for you' : 'Support'} onBack={pop} />}>
      <div className="flex items-center gap-3">
        <Avatar name={g.fromName} size={48} />
        <div>
          <div className="text-[16px] font-semibold">{g.fromName}</div>
          <div className="text-[13px] text-slate">
            {KIND_LABEL[g.kind]} · {g.when}
          </div>
        </div>
      </div>
      {g.kind === 'flower' ? (
        <div className="mt-5 flex flex-col items-center rounded-card bg-rose-50 px-6 py-8 text-center">
          <div className="flower-reveal">
            <Flower size={150} variant={g.flower} />
          </div>
          <div className="mt-1 text-[12px] font-bold tracking-wider text-slate uppercase">{g.flower}</div>
          {g.text && <p className="t-message mt-4 text-[16px]">“{g.text}”</p>}
          <p className="mt-3 text-[12px] font-bold tracking-wider text-slate uppercase">From {first(g.fromName)}</p>
        </div>
      ) : (
        <div className="mt-6">
          <div className="mb-3 text-center text-[12px] font-bold tracking-wider text-slate uppercase">{g.kind === 'note' ? 'Personal note' : 'Comforting message'}</div>
          <Letter message={g.text || ''} from={first(g.fromName)} />
        </div>
      )}
      {req && <p className="mt-3 text-[13px] text-slate">In reply to: “{req.text}”</p>}
      {g.kind === 'flower' && (
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Btn variant={g.gardenSaved ? 'primary' : 'secondary'} onClick={g.gardenSaved ? () => toast('Already saved in My Garden') : saveFlower}>
            {g.gardenSaved && <Check />} {g.gardenSaved ? 'Saved to My Garden' : 'Save to My Garden'}
          </Btn>
          <Btn variant={g.ack === 'thanks' ? 'primary' : 'secondary'} onClick={() => ack('thanks')}>
            {g.ack === 'thanks' && <Check />} {g.ack === 'thanks' ? 'Thank You Sent' : 'Send a Thank You'}
          </Btn>
        </div>
      )}
      <Section title="Acknowledge (optional)">
        <div className={`grid gap-2 ${g.kind === 'flower' ? 'grid-cols-1' : 'grid-cols-2'}`}>
          {g.kind !== 'flower' && (
          <Btn variant={g.ack === 'thanks' ? 'primary' : 'secondary'} onClick={() => ack('thanks')}>
            {g.ack === 'thanks' && <Check />} Say thanks
          </Btn>
          )}
          <Btn variant={g.ack === 'heart' ? 'primary' : 'secondary'} onClick={() => ack('heart')}>
            {g.ack === 'heart' && <Check />} Send a heart
          </Btn>
        </div>
        <p className="mt-3 text-[13px] text-slate">No need to reply. {first(g.fromName)} won’t be told you’ve read this.</p>
      </Section>
      {params?.fromGarden && g.gardenSaved && (
        <div className="mt-5">
          <Btn variant="ghost" onClick={() => setConfirmRemove(true)}>Remove from My Garden</Btn>
        </div>
      )}
      {confirmRemove && (
        <Dialog
          title="Remove this flower from My Garden?"
          onClose={() => setConfirmRemove(false)}
          actions={
            <>
              <Btn onClick={removeFlower}>Remove flower</Btn>
              <Btn variant="secondary" onClick={() => setConfirmRemove(false)}>
                Keep it
              </Btn>
            </>
          }
        >
          {first(g.fromName)} won’t be told. You can save it again later from My Circle.
        </Dialog>
      )}
    </Screen>
  )
}

export function GardenScreen() {
  const { d, pop, push } = useStore()
  const flowers = d.gestures.filter((g) => g.kind === 'flower' && g.gardenSaved)
  return (
    <Screen header={<Header title="My Garden" onBack={pop} />}>
      <Title sub="Flowers from people who care about you, kept privately. Nothing expires, and there are no streaks, rankings or goals.">Supportive memories, kept for you</Title>
      {flowers.length ? (
        <div className="mt-6 grid grid-cols-2 gap-3">
          {flowers.map((g) => (
            <button key={g.id} type="button" onClick={() => push('gesture', { id: g.id, fromGarden: '1' })} className="flex min-h-56 flex-col items-center rounded-card border-[0.75px] border-line bg-athena p-3 text-center transition active:bg-champagne/40">
              <span className="grid w-full place-items-center rounded-control bg-rose-50 py-4">
                <Flower size={76} variant={g.flower} />
              </span>
              <h3 className="mt-3 text-[15px]">{g.flower}</h3>
              <span className="mt-0.5 text-[12.5px] font-semibold">From {first(g.fromName)}</span>
              <span className="text-[12px] text-slate">{g.when}</span>
              {g.text && <span className="t-message mt-2 line-clamp-3 !text-[13px] !leading-snug">“{g.text}”</span>}
            </button>
          ))}
        </div>
      ) : (
        <div className="mt-6 flex flex-col items-center rounded-card border border-dashed border-line px-6 py-10 text-center">
          <Flower size={84} variant="Daisy" />
          <h3 className="mt-4 text-[16px]">Your garden is waiting for its first flower.</h3>
          <p className="mt-1 text-[13px] leading-relaxed text-slate">When a friend sends you flowers, you can choose to keep them here.</p>
        </div>
      )}
      {flowers.length > 0 && <p className="mt-5 text-center text-[12px] text-slate">Tap a flower to revisit its message or remove it.</p>}
    </Screen>
  )
}

/* ---------------- Screen 3: Trusted friend's view (separate, simulated User B) ---------------- */
type FriendPhase = 'inbox' | 'select' | 'preview' | 'message' | 'sent' | 'later' | 'error'

export function FriendView() {
  const { d, friendRequestId, receiveGesture, switchTestUser, flowerSendError, setFlowerSendError } = useStore()
  const req = d.requests.find((r) => r.id === friendRequestId) ?? d.requests.find((r) => r.status === 'sent')
  const friend = d.members.find((m) => m.id === req?.toId)
  const user = d.profile.name || 'User A'
  const [phase, setPhase] = useState<FriendPhase>('inbox')
  const [flower, setFlower] = useState<FlowerName>('Daisy')
  const selected = FLOWERS.find((f) => f.id === flower) ?? FLOWERS[0]
  const [flowerLine, setFlowerLine] = useState<string>(selected.meaning)
  const [note, setNote] = useState(FRIEND_COMFORTS[0])
  const [sentKind, setSentKind] = useState<'flower' | 'message'>('flower')

  const chooseFlower = (name: FlowerName) => {
    const next = FLOWERS.find((f) => f.id === name) ?? FLOWERS[0]
    setFlower(name)
    setFlowerLine(next.meaning)
  }
  const sendFlower = () => {
    if (!req || !friend) return
    if (flowerSendError) {
      setFlowerSendError(false)
      setPhase('error')
      return
    }
    receiveGesture({ fromId: friend.id, requestId: req.id, kind: 'flower', text: flowerLine.trim(), flower })
    setSentKind('flower')
    setPhase('sent')
  }
  const sendMessage = () => {
    if (!req || !friend || !note.trim()) return
    receiveGesture({ fromId: friend.id, requestId: req.id, kind: 'note', text: note.trim() })
    setSentKind('message')
    setPhase('sent')
  }

  return (
    <div className="flex h-full flex-col bg-athena">
      <div className="flex h-14 shrink-0 items-center gap-3 border-b border-line bg-champagne px-4">
        <Avatar name={friend?.name ?? 'User B'} size={32} />
        <div className="flex-1">
          <div className="text-[14px] font-semibold">User B · {friend?.name ?? 'Trusted friend'}</div>
          <div className="text-[11px] text-slate">Trusted Circle view</div>
        </div>
        <StatusLabel tone="neutral">Simulated</StatusLabel>
      </div>

      {phase === 'inbox' && (
        <Screen>
          <div className="text-[12px] font-bold tracking-wider text-slate uppercase">Incoming request</div>
          {!req || !friend ? (
            <Card dashed className="mt-4">
              <div className="text-[16px] font-semibold">No support requests yet</div>
              <div className="mt-1 text-[14px] text-slate">Switch to User A and send a request first.</div>
            </Card>
          ) : (
            <>
              <div className="mt-4 rounded-card border-[0.75px] border-teal bg-teal-50 p-4">
                <div className="flex items-center gap-3">
                  <Avatar name={user} me size={44} />
                  <div>
                    <div className="text-[16px] font-semibold">{user}</div>
                    <div className="text-[13px] text-slate">{req.when}</div>
                  </div>
                </div>
                <div className="mt-3 rounded-card rounded-tl-none bg-rose-50 p-4 text-[15px] leading-snug">“{req.text}”</div>
                <p className="mt-3 text-[13px] text-slate">{user} deliberately shared only this message. No check-ins or reflections are included.</p>
              </div>
              <div className="mt-5 space-y-2">
                <Btn onClick={() => setPhase('select')}>Send Flowers</Btn>
                <Btn variant="secondary" onClick={() => setPhase('message')}>Send a Message</Btn>
                <Btn variant="ghost" onClick={() => setPhase('later')}>Respond Later</Btn>
              </div>
            </>
          )}
        </Screen>
      )}

      {phase === 'select' && (
        <Screen header={<Header title="Choose flowers" onBack={() => setPhase('inbox')} backLabel="Back" right={<HeaderAction onClick={() => setPhase('inbox')}>Cancel</HeaderAction>} />} footer={<Btn onClick={() => setPhase('preview')}>Preview your flowers</Btn>}>
          <h2 className="text-[22px] leading-tight">Pick one flower or bouquet</h2>
          <p className="mt-1 text-[14px] text-slate">Each choice is free and private. There are no points or rewards.</p>
          <div className="mt-5 grid grid-cols-2 gap-3" role="group" aria-label="Flower selection">
            {FLOWERS.map((f) => {
              const on = flower === f.id
              return (
                <button key={f.id} type="button" aria-pressed={on} aria-label={`${f.id}: ${f.meaning}`} onClick={() => chooseFlower(f.id)} className={`flex min-h-52 flex-col items-center rounded-card border-[0.75px] p-3 text-center transition ${on ? 'border-teal bg-rose-50 ring-1 ring-teal' : 'border-line bg-athena active:bg-champagne/40'}`}>
                  <Flower size={84} variant={f.id} />
                  <span className="mt-2 text-[15px] font-bold">{f.id}</span>
                  <span className="mt-1 text-[12px] leading-snug text-slate">{f.meaning}</span>
                  <span className="mt-auto"><Radio on={on} /></span>
                </button>
              )
            })}
          </div>
        </Screen>
      )}

      {phase === 'preview' && req && friend && (
        <Screen
          header={<Header title="Preview flowers" onBack={() => setPhase('select')} backLabel="Back" right={<HeaderAction onClick={() => setPhase('inbox')}>Cancel</HeaderAction>} />}
          footer={<Btn onClick={sendFlower}>Send Flowers</Btn>}
        >
          <div className="flex flex-col items-center rounded-card bg-rose-50 p-6 text-center">
            <div className="flower-reveal">
              <Flower size={140} variant={flower} />
            </div>
            <h2 className="mt-2 text-[20px]">{flower}</h2>
            <div className="mt-1 text-[14px] text-slate">{selected.meaning}</div>
            {flowerLine.trim() && <p className="t-message mt-4 text-[15px]">“{flowerLine.trim()}”</p>}
            <p className="mt-3 text-[12px] font-bold tracking-wider text-slate uppercase">From {friend.name.split(' ')[0]}</p>
          </div>
          <div className="mt-5 text-[13px] font-semibold tracking-wide text-slate uppercase">Recipient</div>
          <div className="mt-2 flex items-center gap-3 rounded-card border-[0.75px] border-line p-3">
            <Avatar name={user} me />
            <span className="text-[16px] font-semibold">{user}</span>
          </div>
          <div className="mt-5">
            <Field label="Supportive message (optional)" value={flowerLine} onChange={(v) => setFlowerLine(v.slice(0, 180))} placeholder="You can leave this blank." multiline />
            <div className="mt-1 text-right text-[12px] text-slate">{flowerLine.length}/180</div>
          </div>
          <Note>Only the flowers, your name and this message will be shared.</Note>
        </Screen>
      )}

      {phase === 'message' && req && friend && (
        <Screen
          header={<Header title="Send a message" onBack={() => setPhase('inbox')} right={<HeaderAction onClick={() => setPhase('inbox')}>Cancel</HeaderAction>} />}
          footer={<Btn onClick={sendMessage} disabled={!note.trim()}>Send Message</Btn>}
        >
          <h2 className="text-[22px] leading-tight">A short note for {user}</h2>
          <div className="mt-5">
            <Field label="Message" value={note} onChange={(v) => setNote(v.slice(0, 180))} multiline />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {FRIEND_COMFORTS.map((m) => <Chip key={m} label={m} selected={note === m} onClick={() => setNote(m)} />)}
          </div>
        </Screen>
      )}

      {phase === 'error' && (
        <Screen
          footer={
            <>
              <Btn onClick={() => setPhase('preview')}>Try again</Btn>
              <Btn variant="secondary" onClick={() => setPhase('inbox')}>Cancel</Btn>
            </>
          }
        >
          <div className="flex flex-col items-center pt-10 text-center">
            <span className="grid size-20 place-items-center rounded-full bg-rose-50 text-[28px] font-bold text-burgundy">!</span>
            <h1 className="mt-5 text-[22px] leading-tight">Flowers couldn’t be sent</h1>
            <p className="mt-2 text-[15px] text-slate">This is a simulated error. Nothing was delivered. Try again or cancel.</p>
          </div>
        </Screen>
      )}

      {phase === 'later' && (
        <Screen footer={<Btn onClick={switchTestUser}>Switch back to User A</Btn>}>
          <div className="flex flex-col items-center pt-10 text-center">
            <span className="luna-splash grid size-16 place-items-center rounded-full bg-teal-50 text-teal-600"><Check className="scale-[2]" /></span>
            <h1 className="mt-5 text-[22px] leading-tight">Saved for later</h1>
            <p className="mt-2 text-[15px] text-slate">Nothing was sent. The request will still be here when User B returns.</p>
          </div>
        </Screen>
      )}

      {phase === 'sent' && (
        <Screen footer={<Btn onClick={switchTestUser}>Switch back to User A</Btn>}>
          <div className="flex flex-col items-center pt-8 text-center">
            <span className="luna-splash grid size-24 place-items-center rounded-full bg-teal-50">
              {sentKind === 'flower' ? <Flower size={76} variant={flower} /> : <Glyph size={36} />}
            </span>
            <h1 className="mt-5 text-[22px] leading-tight">{sentKind === 'flower' ? 'Your flowers are on their way!' : 'Your message is on its way!'}</h1>
            <p className="mt-2 text-[15px] text-slate">{user} will receive {sentKind === 'flower' ? 'them' : 'it'} inside My Circle.</p>
          </div>
        </Screen>
      )}
    </div>
  )
}
