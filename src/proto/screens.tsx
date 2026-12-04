import { useEffect, useState } from 'react'
import { fmtDate, fmtTime, statusLabel } from './data'
import { useStore } from './store'
import { AvatarPicker, BuddyForm, ConsentForm, PairingPanel, PrefsForm, ProfileForm } from './forms'
import { upcomingReminders } from './kitLogic'
import { AppBar, Avatar, Btn, Buddy, BuddyAvatar, Card, Check, Chevron, Header, Icon, IconTile, LinkBtn, List, LunaLogo, Note, Pouch, Row, Screen, Section, StatusLabel, Toggle } from './ui'

type P = { params?: Record<string, string> }

/* ---------------- Home (direct app route) ---------------- */
const GESTURE_VERB = { flower: 'sent you flowers', note: 'wrote you a note', comfort: 'sent a comforting message' } as const

export function HomeScreen() {
  const { d, push, setTab, setNotifOpen } = useStore()
  const name = d.profile.name || 'there'
  const needs = d.kit.filter((k) => k.status === 'needs')
  const low = d.kit.filter((k) => k.status === 'low')
  const attention = [...needs, ...low]
  const next = upcomingReminders(d)[0]
  const nextItem = next && d.kit.find((k) => k.id === next.itemId)
  const latest = d.gestures[0]
  const unread = d.gestures.filter((g) => !g.read).length
  const active = d.members.filter((m) => m.status === 'active')

  return (
    <Screen
      header={
        <AppBar
          right={
            <button type="button" onClick={() => setTab('profile')} aria-label="Profile and settings" className="grid size-11 place-items-center rounded-full transition active:scale-95">
              <Avatar name={d.profile.name || 'Me'} me size={36} />
            </button>
          }
        />
      }
    >
      {/* Greeting */}
      <div>
        <div className="text-[12px] font-bold tracking-wider text-slate uppercase">Tuesday, 14 May</div>
        <h1 className="mt-1.5 text-[24px] leading-tight">Hi, {name}</h1>
        <p className="mt-1.5 text-[14px] leading-relaxed text-slate">{attention.length ? 'A couple of essentials could use a look today.' : 'Your care kit is ready for whatever today brings.'}</p>
      </div>

      {/* Primary: My Care Kit */}
      <section aria-label="My Care Kit" className="mt-5 overflow-hidden rounded-card border-[0.75px] border-line bg-athena">
        <div className="flex items-center gap-4 bg-champagne/50 px-4 py-4">
          <div className="shrink-0 rounded-card bg-athena/70 p-1.5">
            <Pouch size={92} />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-[18px] leading-tight">My Care Kit</h2>
            <p className="mt-1.5 text-[13px] leading-snug text-graphite">
              {d.kit.length ? (
                <>
                  <span className="font-bold">{d.kit.length}</span> {d.kit.length === 1 ? 'item' : 'items'} tracked in your pouch list
                </>
              ) : (
                'Nothing tracked yet'
              )}
            </p>
            <div className="mt-2">
              {!d.kit.length ? (
                <StatusLabel tone="neutral">Empty checklist</StatusLabel>
              ) : attention.length ? (
                <StatusLabel tone={needs.length ? 'alert' : 'warn'}>{attention.length} may need replenishing</StatusLabel>
              ) : (
                <StatusLabel tone="success" icon="check">
                  All stocked
                </StatusLabel>
              )}
            </div>
          </div>
        </div>
        <div className="p-4">
          {attention.length > 0 && (
            <ul className="mb-4 space-y-2" aria-label="Items that may need replenishing">
              {attention.map((k) => (
                <li key={k.id} className="flex items-center justify-between gap-3 text-[14px]">
                  <span className="font-semibold">{k.name}</span>
                  <StatusLabel tone={k.status === 'needs' ? 'alert' : 'warn'}>{k.status === 'needs' ? 'Needs restock' : 'Running low'}</StatusLabel>
                </li>
              ))}
            </ul>
          )}
          {!d.kit.length && <p className="mb-4 text-[13px] leading-relaxed text-slate">Add the pads, tampons and comforts you like to carry, and Luna will help you keep them stocked.</p>}
          <Btn onClick={() => (d.kit.length ? setTab('kit') : push('kitEdit'))} icon="arrow">
            {d.kit.length ? 'View My Kit' : 'Add your first item'}
          </Btn>
          {!d.kit.length && (
            <div className="mt-1 text-center">
              <LinkBtn onClick={() => setTab('kit')}>View My Kit</LinkBtn>
            </div>
          )}
        </div>
      </section>

      {/* Restock reminder */}
      <Section title="Next restock reminder" action={<LinkBtn onClick={() => push('reminders')}>See all</LinkBtn>}>
        {next && nextItem ? (
          <div className={`rounded-card border-[0.75px] border-line bg-athena p-4 ${d.remindersPaused ? 'opacity-70' : ''}`}>
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-champagne">
                <Icon name="reminder" size={18} className="text-midnight" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-[16px] leading-tight">{nextItem.name}</h3>
                <div className="mt-1 text-[13px] font-semibold">
                  {fmtDate(next.date)} · {fmtTime(next.time)}
                </div>
              </div>
              {d.remindersPaused ? <StatusLabel tone="warn">Paused</StatusLabel> : <StatusLabel tone={nextItem.status === 'available' ? 'success' : nextItem.status === 'low' ? 'warn' : 'alert'}>{statusLabel(nextItem.status)}</StatusLabel>}
            </div>
            <div className="mt-4">
              <Btn variant="secondary" size="sm" onClick={() => push('reminders')} className="w-full">
                Manage reminders
              </Btn>
            </div>
            <div className="mt-1 text-center">
              <LinkBtn onClick={() => setNotifOpen(true)}>Preview a reminder notification</LinkBtn>
            </div>
          </div>
        ) : (
          <Card dashed>
            <div className="text-[15px] font-semibold">No upcoming reminders</div>
            <div className="mt-1 text-[13px] leading-relaxed text-slate">{d.kit.length ? 'Set a gentle nudge to check an item in your kit.' : 'Add an item to your kit first, then set a reminder for it.'}</div>
            <div className="mt-3">
              <Btn variant="secondary" size="sm" onClick={() => push(d.kit.length ? 'reminderSetup' : 'kitEdit')}>
                {d.kit.length ? 'Set a reminder' : 'Add an item'}
              </Btn>
            </div>
          </Card>
        )}
      </Section>

      {/* My Circle */}
      <Section title="My Circle" action={<LinkBtn onClick={() => setTab('circle')}>Open</LinkBtn>}>
        <div className="rounded-card border-[0.75px] border-line bg-athena p-4">
          {d.members.length ? (
            <div className="flex items-center gap-3">
              <div className="flex shrink-0 -space-x-2.5">
                {d.members.slice(0, 4).map((m) => (
                  <span key={m.id} className="rounded-full ring-2 ring-athena">
                    <Avatar name={m.name} size={38} />
                  </span>
                ))}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[14px] font-bold">
                  {active.length} trusted {active.length === 1 ? 'person' : 'people'}
                </div>
                <div className="text-[12.5px] text-slate">{d.members.length > active.length ? `${d.members.length - active.length} invite pending` : 'Request support any time'}</div>
              </div>
              {unread > 0 && <StatusLabel tone="info">{unread} new</StatusLabel>}
            </div>
          ) : (
            <div className="text-[13px] leading-relaxed text-slate">Your circle is where the people you trust can send flowers and kind words. Add someone to get started.</div>
          )}

          {latest ? (
            <div className="mt-3 flex items-start gap-3 rounded-control bg-rose-50 p-3">
              <Avatar name={latest.fromName} size={32} />
              <div className="min-w-0 flex-1">
                <div className="text-[12.5px] text-slate">
                  <span className="font-bold text-ink">{latest.fromName.split(' ')[0]}</span> {GESTURE_VERB[latest.kind]} · {latest.when}
                </div>
                {latest.text && <p className="t-message mt-1 line-clamp-2 !text-[13px] !leading-snug">“{latest.text}”</p>}
              </div>
            </div>
          ) : (
            <div className="mt-3 rounded-chip border border-dashed border-line p-3 text-[12.5px] text-slate">Flowers, notes and kind messages from your circle will appear here.</div>
          )}

          <div className="mt-4">
            {d.members.length ? (
              <Btn variant="secondary" size="sm" onClick={() => setTab('circle')} className="w-full">
                Go to My Circle
              </Btn>
            ) : (
              <Btn size="sm" onClick={() => push('invite')} className="w-full">
                Add someone you trust
              </Btn>
            )}
          </div>
        </div>
      </Section>

      {/* Buddy connection (instructional only: check-ins start from the pouch) */}
      <Section title="Your buddy">
        <div className="rounded-card bg-rose-50 p-4">
          <div className="flex items-start gap-3.5">
            <button type="button" onClick={() => push('buddy')} aria-label={`Visit ${d.buddyName}`} className="shrink-0 rounded-full transition active:scale-95">
              <BuddyAvatar size={100} />
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="text-[16px]">{d.buddyName}</h3>
                {d.paired ? (
                  <StatusLabel tone="success" icon="check">
                    Pouch linked
                  </StatusLabel>
                ) : (
                  <StatusLabel tone="warn">Not linked</StatusLabel>
                )}
              </div>
              <p className="t-message mt-1.5">{d.paired ? `“Tap your Luna pouch to check in with me.”` : '“Link your Luna pouch so we can chat whenever you tap it.”'}</p>
            </div>
          </div>
          <p className="mt-3 text-[12.5px] leading-relaxed text-graphite">Check-ins and reflections happen in the private chat your pouch opens, never from this screen.</p>
          <div className="mt-2 flex flex-wrap gap-x-4">
            <LinkBtn onClick={() => push('pair')}>{d.paired ? 'How the pouch works' : 'Link my pouch'}</LinkBtn>
            <LinkBtn onClick={() => push('buddy')}>Meet {d.buddyName}</LinkBtn>
          </div>
        </div>
      </Section>

      {/* Comfort Zone (P2): deliberately secondary */}
      <button type="button" onClick={() => push('comfortZone')} className="mt-7 flex min-h-14 w-full items-center gap-3 rounded-chip border border-dashed border-line bg-athena px-4 py-2.5 text-left transition active:bg-champagne/40">
        <IconTile size={32} name="flower" />
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-bold">Comfort Zone</div>
          <div className="text-[12px] text-slate">Gentle relief ideas · early preview</div>
        </div>
        <StatusLabel tone="info">P2</StatusLabel>
        <Chevron className="text-slate" />
      </button>
    </Screen>
  )
}

/* ---------------- Buddy display (direct app) ---------------- */
export function BuddyScreen() {
  const { d, pop, push, setTab } = useStore()
  return (
    <Screen header={<Header title="Your buddy" onBack={pop} />}>
      <div className="flex flex-col items-center rounded-card bg-rose-50 py-8">
        <Buddy size={170} label={d.buddyName} />
        <div className="mt-2 max-w-64 text-center text-[15px] text-slate">“Remember to drink some water and be gentle with yourself.”</div>
        <div className="mt-4">
          <LinkBtn onClick={() => push('editBuddy')}>Rename {d.buddyName}</LinkBtn>
        </div>
      </div>

      <Section title="Care pouch">
        <List>
          <Row title={d.paired ? 'Care pouch linked' : 'No pouch linked'} desc={d.paired ? `Linked · last opened ${d.lastOpen ? `${d.lastOpen.when.toLowerCase()} via ${d.lastOpen.method}` : 'not yet'}` : 'Link it to chat with your buddy'} onClick={() => push('pair')} />
        </List>
        <div className="mt-3">
          <Note>Chats, check-ins and reflections open only when you tap or scan your care pouch.</Note>
        </div>
      </Section>

      <Section title={`${d.buddyName} can also help with`}>
        <List>
          <Row title="My Kit" desc="Your essentials and restock reminders" onClick={() => setTab('kit')} />
          <Row title="My Circle" desc="Encouragement from people you trust" onClick={() => setTab('circle')} />
        </List>
      </Section>
    </Screen>
  )
}

/* ---------------- Profile & settings ---------------- */
export function ProfileScreen() {
  const { d, set, push, requireSignIn } = useStore()
  const style = { check: 'Check on me', words: 'Just kind words', space: 'Give me space' }[d.prefs.support] ?? ''
  const activeRem = d.reminders.filter((r) => r.enabled).length
  return (
    <Screen header={<AppBar title="Profile" />}>
      <Card onClick={() => push('editProfile')}>
        <div className="flex items-center gap-4">
          <Avatar name={d.profile.name || '?'} size={60} me />
          <div className="flex-1">
            <div className="text-[18px] font-semibold">{d.profile.name || 'Add your name'}</div>
            <div className="text-[14px] text-slate">{[d.profile.pronouns, d.profile.age].filter(Boolean).join(' · ') || 'Profile details'}</div>
          </div>
          <span className="t-link text-[13px]">Edit</span>
        </div>
      </Card>
      <Section title="Restock Reminders">
        <List>
          <Row title="Reminder settings" desc={d.remindersPaused ? 'All paused' : `${activeRem} of ${d.reminders.length} on`} onClick={() => push('reminderSettings')} />
          <Row title="Upcoming reminders" desc="Snooze, restock or edit" onClick={() => push('reminders')} />
        </List>
      </Section>
      <Section title="Personal">
        <List>
          <Row title="Support preferences" desc={`${d.prefs.comfort.join(', ') || 'No comfort types yet'} · ${style}`} onClick={() => push('editPrefs')} />
          <Row title="Notifications" desc="Messages from your circle" onClick={() => push('notifications')} />
        </List>
      </Section>
      <Section title="Buddy & care pouch">
        <List>
          <Row leading={<Buddy size={40} />} title={d.buddyName} desc="Rename your buddy" onClick={() => push('editBuddy')} />
          <Row title="Care pouch" desc={d.paired ? `Linked to ${d.buddyName} · NFC + QR` : 'Not linked'} onClick={() => push('pair')} />
        </List>
      </Section>
      <Section title="Privacy">
        <List>
          <Row title="Saved check-ins & reflections" desc={`${d.checkins.length} check-ins · ${d.reflections.length} reflections · view or delete`} onClick={() => push('saved')} />
          <Row title="Privacy & consent" desc="What’s stored and shared" onClick={() => push('consent')} />
          <Row title="When to seek medical care" desc="Help & safety information" onClick={() => push('help')} />
        </List>
      </Section>
      <div className="mt-6">
        <Btn
          variant="ghost"
          onClick={() => {
            set((c) => ({ ...c, signedIn: false }))
            requireSignIn('app')
          }}
        >
          Sign out
        </Btn>
      </div>
      <Section title="About Luna">
        <div className="flex items-center gap-4 rounded-card bg-rose-50 p-4">
          <LunaLogo size={36} />
          <p className="flex-1 text-[12.5px] leading-snug text-graphite">Gentle support for period pain, with your care pouch, your buddy and the people you trust. Prototype version · fictional data.</p>
        </div>
      </Section>
    </Screen>
  )
}

export function EditProfileScreen() {
  const { d, set, pop, push, toast } = useStore()
  const [v, setV] = useState(d.profile)
  return (
    <Screen header={<Header title="Profile details" onBack={pop} />} footer={<Btn onClick={() => (set((c) => ({ ...c, profile: v })), toast('Profile saved'), pop())}>Save</Btn>}>
      <div className="mb-6 flex items-center gap-4 rounded-card border-[0.75px] border-line bg-athena p-4">
        <Avatar name={v.name || '?'} size={72} me />
        <div className="flex-1">
          <div className="text-[15px] font-semibold">Profile avatar</div>
          <div className="mt-0.5 text-[13px] text-slate">Shown on your profile and in your circle</div>
          <div className="mt-2.5">
            <Btn variant="secondary" size="sm" onClick={() => push('editAvatar')}>
              Change Avatar
            </Btn>
          </div>
        </div>
      </div>
      <ProfileForm value={v} onChange={setV} />
    </Screen>
  )
}

export function EditAvatarScreen() {
  const { selectedProfileAvatarId, setSelectedProfileAvatarId, pop, toast } = useStore()
  const [avatarId, setAvatarId] = useState(selectedProfileAvatarId)
  return (
    <Screen
      header={<Header title="Choose your little look!" onBack={pop} />}
      footer={
        <div className="flex gap-3">
          <Btn variant="secondary" className="!w-auto flex-1" onClick={pop}>
            Cancel
          </Btn>
          <Btn
            className="!w-auto flex-[2]"
            onClick={() => {
              setSelectedProfileAvatarId(avatarId)
              toast('Your avatar has been updated!')
              pop()
            }}
          >
            Save
          </Btn>
        </div>
      }
    >
      <p className="mb-5 text-[15px] leading-relaxed text-slate">Pick an avatar that feels like you. You can always change it later!</p>
      <AvatarPicker value={avatarId} onChange={setAvatarId} />
    </Screen>
  )
}

export function EditPrefsScreen() {
  const { d, set, pop, toast } = useStore()
  const [v, setV] = useState(d.prefs)
  return (
    <Screen header={<Header title="Support preferences" onBack={pop} />} footer={<Btn onClick={() => (set((c) => ({ ...c, prefs: v })), toast('Preferences saved — suggestions updated'), pop())}>Save</Btn>}>
      <PrefsForm value={v} onChange={setV} />
    </Screen>
  )
}

export function EditBuddyScreen() {
  const { d, set, pop, toast } = useStore()
  const [v, setV] = useState(d.buddyName)
  return (
    <Screen header={<Header title="Your buddy" onBack={pop} />} footer={<Btn disabled={!v.trim()} onClick={() => (set((c) => ({ ...c, buddyName: v.trim() })), toast(`Say hi to ${v.trim()}`), pop())}>Save name</Btn>}>
      <BuddyForm name={v} onChange={setV} />
    </Screen>
  )
}

/* Care pouch: physical–digital explanation, paired status, mock connection test. */
export function PairScreen() {
  const { d, set, pop, toast, log, openKit } = useStore()
  const [repair, setRepair] = useState(!d.paired)
  const [test, setTest] = useState<'idle' | 'testing' | 'ok'>('idle')
  useEffect(() => {
    log('pouch:viewed')
  }, [log])
  useEffect(() => {
    if (test !== 'testing') return
    const t = window.setTimeout(() => setTest('ok'), 1300)
    return () => window.clearTimeout(t)
  }, [test])

  if (!d.paired || repair)
    return (
      <Screen header={<Header title="Link care pouch" onBack={d.paired ? () => setRepair(false) : pop} />}>
        <p className="mb-5 text-[15px] leading-relaxed text-slate">Tapping or scanning your pouch opens a private chat with {d.buddyName}.</p>
        <PairingPanel
          buddyName={d.buddyName}
          initial={d.paired}
          onPaired={(m) => {
            set((c) => ({ ...c, paired: m, pairedOn: 'Today' }))
            setRepair(false)
            setTest('idle')
            toast('Pouch linked')
          }}
        />
        <div className="mt-6">
          <PouchExplainer name={d.buddyName} />
        </div>
      </Screen>
    )

  const details: [string, string][] = [
    ['Status', 'Linked'],
    ['Opens', `Chat with ${d.buddyName}`],
    ['Works with', 'NFC tap + QR scan'],
    ['Linked on', d.pairedOn || 'Today'],
    ['Last opened', d.lastOpen ? `${d.lastOpen.when} · via ${d.lastOpen.method}` : 'Not yet'],
  ]
  return (
    <Screen header={<Header title="Your care pouch" onBack={pop} />}>
      <div className="flex flex-col items-center rounded-card bg-champagne/40 pt-5 pb-4">
        <Pouch size={270} labels highlight={test === 'testing' ? 'NFC' : null} />
        <span className="mt-3">
          <StatusLabel tone="success" icon="check">
            Linked to {d.buddyName}
          </StatusLabel>
        </span>
      </div>

      <PouchExplainer name={d.buddyName} />

      <Section title="Pouch details">
        <dl className="divide-y divide-fog rounded-control border-[0.75px] border-line">
          {details.map(([k, v]) => (
            <div key={k} className="flex min-h-12 items-center justify-between gap-4 px-4 text-[14px]">
              <dt className="text-slate">{k}</dt>
              <dd className="text-right font-bold">{v}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Card className="mt-4">
        {test === 'ok' ? (
          <div className="flex gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-teal-50 text-teal-600">
              <Check />
            </span>
            <div className="flex-1">
              <div className="text-[15px] font-semibold">Connection confirmed</div>
              <div className="mt-0.5 text-[13px] text-slate">This pouch opens your chat with {d.buddyName}. (Simulated)</div>
              <button type="button" className="t-link mt-2 text-[12px]" onClick={() => setTest('testing')}>
                Test again
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="text-[15px] font-semibold">{test === 'testing' ? 'Hold your pouch near your phone…' : 'Check your pouch'}</div>
            <div className="mt-0.5 text-[13px] text-slate">Make sure tapping still opens {d.buddyName}.</div>
            <div className="mt-3">
              <Btn variant="secondary" onClick={() => setTest('testing')} disabled={test === 'testing'}>
                {test === 'testing' ? 'Testing…' : 'Test connection'}
              </Btn>
            </div>
          </>
        )}
      </Card>

      <div className="mt-4">
        <Btn variant="secondary" onClick={openKit}>
          Go to My Kit
        </Btn>
      </div>

      <div className="mt-7 space-y-2">
        <Btn variant="secondary" onClick={() => setRepair(true)}>
          Link a different pouch
        </Btn>
        <Btn
          variant="ghost"
          onClick={() => {
            set((c) => ({ ...c, paired: null, pairedOn: '', lastOpen: null }))
            setRepair(true)
            toast('Pouch unlinked — it will no longer open your buddy chat')
          }}
        >
          Unlink pouch
        </Btn>
      </div>
    </Screen>
  )
}

export function PouchExplainer({ name }: { name: string }) {
  return (
    <>
      <Section title="How the pouch and app work together">
        <ol className="space-y-2">
          {[
            ['Carry', 'Keep pads, tampons, heat patches and other essentials in the pouch.'],
            ['List', 'My Kit in the app is your checklist of what you usually carry. You update it yourself.'],
            ['Remind', 'Restock reminders nudge you to check your essentials. Nothing is bought for you.'],
            ['Tap', `Tap the NFC tag or scan the QR label to open a private chat with ${name}.`],
          ].map(([t, x], i) => (
            <li key={t} className="flex gap-3 rounded-control border-[0.75px] border-line bg-athena p-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-champagne text-[14px] font-bold">{i + 1}</span>
              <div>
                <div className="text-[15px] font-semibold">{t}</div>
                <div className="text-[13px] leading-snug text-slate">{x}</div>
              </div>
            </li>
          ))}
        </ol>
      </Section>
      <Section title="Good to know">
        <div className="space-y-2">
          <Note>The pouch can’t detect what’s inside it. The app only knows what you tell it.</Note>
          <Note>The tag only holds a link that opens your chat. No health data, names or passwords are stored on it.</Note>
          <Note>The link isn’t a login. You still need to be signed in to see private information.</Note>
          <Note>Tapping or scanning never notifies your circle.</Note>
        </div>
      </Section>
    </>
  )
}

export function ConsentScreen() {
  const { d, set, pop, toast } = useStore()
  const [v, setV] = useState(d.consent)
  const [cleared, setCleared] = useState(false)
  return (
    <Screen header={<Header title="Privacy & consent" onBack={pop} />} footer={<Btn onClick={() => (set((c) => ({ ...c, consent: v })), toast('Privacy settings saved'), pop())}>Save</Btn>}>
      <ConsentForm value={v} onChange={setV} />
      <div className="mt-5">
        <Btn
          variant="secondary"
          disabled={cleared}
          onClick={() => {
            set((c) => ({ ...c, checkins: [], reflections: [] }))
            setCleared(true)
            toast('Check-in & reflection history deleted')
          }}
        >
          {cleared ? 'History deleted' : 'Delete my check-in history'}
        </Btn>
      </div>
    </Screen>
  )
}

export function NotificationsScreen() {
  const { d, set, pop, push } = useStore()
  const n = d.notifications
  const upd = (patch: Partial<typeof n>) => set((c) => ({ ...c, notifications: { ...c.notifications, ...patch } }))
  return (
    <Screen header={<Header title="Notifications" onBack={pop} />}>
      <div className="rounded-card border-[0.75px] border-line px-4">
        <Toggle checked={n.encouragement} onChange={(encouragement) => upd({ encouragement })} label="Messages from my circle" />
      </div>
      <div className="mt-4">
        <List>
          <Row title="Restock reminders" desc={d.remindersPaused ? 'All paused' : `${d.reminders.filter((r) => r.enabled).length} on`} onClick={() => push('reminderSettings')} />
        </List>
      </div>
    </Screen>
  )
}

export function HelpScreen() {
  const { pop, toast } = useStore()
  return (
    <Screen header={<Header title="Medical care" onBack={pop} />}>
      <Card>
        <div className="text-[16px] font-semibold">When to contact a health professional</div>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-[14px] leading-relaxed text-graphite">
          <li>Pain that stops you from doing daily activities</li>
          <li>Sudden, severe, or unusual pain</li>
          <li>Very heavy bleeding, fever, or fainting</li>
          <li>Pain that’s getting worse over several cycles</li>
        </ul>
      </Card>
      <div className="mt-3">
        <Note>In an emergency, call your local emergency number. This app doesn’t provide medical diagnosis or treatment.</Note>
      </div>
      <Section title="Support">
        <List>
          <Row title="Common questions" desc="Answers about your pouch, reminders and privacy" onClick={() => toast("Help articles aren’t available in this prototype")} />
          <Row title="Contact the Luna team" desc="Questions or feedback" onClick={() => toast("Contact isn’t available in this prototype")} />
        </List>
      </Section>
    </Screen>
  )
}
