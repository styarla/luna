import { useEffect, useState } from 'react'
import { CATEGORIES, PROFILE_AVATARS, SUPPORT_STYLES, type Category, type Data, type ProfileAvatarId } from './data'
import { Btn, Buddy, Check, Chip, Field, Glyph, IconTile, Note, Pouch, ProfileAvatar, Radio, Tabs, Toggle, type IconName } from './ui'

export function AvatarPicker({ value, onChange }: { value: ProfileAvatarId; onChange: (id: ProfileAvatarId) => void }) {
  const current = PROFILE_AVATARS.find((a) => a.id === value) ?? PROFILE_AVATARS[0]
  return (
    <div>
      <div className="flex flex-col items-center rounded-card bg-champagne/40 py-6 text-center">
        <ProfileAvatar id={current.id} size={104} className="border-2 border-[#82007C] bg-athena ring-4 ring-[#82007C]/15" />
        <div className="mt-3 text-[16px] font-bold text-ink">{current.label}</div>
        <div className="mt-0.5 text-[12.5px] text-slate">Selected avatar</div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Choose your profile avatar">
        {PROFILE_AVATARS.map((av) => {
          const selected = av.id === value
          return (
            <button
              key={av.id}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={`${av.label} avatar${selected ? ', selected' : ''}`}
              onClick={() => onChange(av.id)}
              className={`relative flex min-h-28 flex-col items-center justify-center rounded-card border p-3.5 text-center transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#82007C] ${
                selected ? 'scale-[1.02] border-2 border-[#82007C] bg-rose-50/70 shadow-sm ring-2 ring-[#82007C]/20' : 'border-[0.75px] border-line bg-athena active:bg-champagne/40'
              }`}
            >
              {selected && (
                <span aria-hidden className="absolute top-2.5 right-2.5 grid size-6 place-items-center rounded-full bg-[#82007C] text-athena">
                  <Check />
                </span>
              )}
              <ProfileAvatar id={av.id} size={64} className={selected ? 'border-[#82007C]/40 bg-athena' : ''} />
              <span className={`mt-2 text-[14px] font-bold ${selected ? 'text-[#82007C]' : 'text-ink'}`}>{av.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function ProfileForm({ value, onChange }: { value: Data['profile']; onChange: (v: Data['profile']) => void }) {
  return (
    <div className="space-y-6">
      <Field label="What should we call you?" value={value.name} onChange={(name) => onChange({ ...value, name })} placeholder="First name or nickname" />
      <div>
        <div className="text-[13px] font-bold text-graphite">Pronouns</div>
        <div className="mt-2 flex flex-wrap gap-2">
          {['she/her', 'they/them', 'he/him', 'Prefer not to say'].map((p) => (
            <Chip key={p} label={p} selected={value.pronouns === p} onClick={() => onChange({ ...value, pronouns: value.pronouns === p ? '' : p })} />
          ))}
        </div>
      </div>
      <div>
        <div className="text-[13px] font-bold text-graphite">Age range</div>
        <div className="mt-2 flex flex-wrap gap-2">
          {['Under 18', '18–24', '25–34', '35+'].map((p) => (
            <Chip key={p} label={p} selected={value.age === p} onClick={() => onChange({ ...value, age: value.age === p ? '' : p })} />
          ))}
        </div>
      </div>
    </div>
  )
}

export function PrefsForm({ value, onChange }: { value: Data['prefs']; onChange: (v: Data['prefs']) => void }) {
  const toggle = (c: Category) => onChange({ ...value, comfort: value.comfort.includes(c) ? value.comfort.filter((x) => x !== c) : [...value.comfort, c] })
  return (
    <div className="space-y-7">
      <div>
        <div className="text-[13px] font-bold text-graphite">What usually comforts you?</div>
        <div className="mt-1 text-[13px] text-slate">Pick any. We’ll suggest these first.</div>
        <div className="mt-3 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <Chip key={c} label={c} selected={value.comfort.includes(c)} onClick={() => toggle(c)} />
          ))}
        </div>
      </div>
      <div>
        <div className="text-[13px] font-bold text-graphite">How would you like your circle to support you?</div>
        <div className="mt-3 space-y-2">
          {SUPPORT_STYLES.map((s) => {
            const sel = value.support === s.id
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={sel}
                onClick={() => onChange({ ...value, support: s.id })}
                className={`flex min-h-16 w-full items-center gap-3 rounded-control border-[0.75px] px-4 py-3 text-left ${sel ? 'border-teal bg-champagne/50 ring-1 ring-teal' : 'border-line bg-athena'}`}
              >
                <Radio on={sel} />
                <span>
                  <span className="block text-[14px] font-bold">{s.label}</span>
                  <span className="block text-[13px] text-slate">{s.desc}</span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
      <div className="rounded-card border-[0.75px] border-line bg-athena px-4">
        <Toggle checked={value.nudges} onChange={(nudges) => onChange({ ...value, nudges })} label="Gentle comfort nudges" desc="Occasional reminders to rest, hydrate or use heat." />
      </div>
    </div>
  )
}

export function BuddyForm({ name, onChange }: { name: string; onChange: (v: string) => void }) {
  return (
    <div>
      <div className="flex justify-center rounded-card bg-rose-50 py-8">
        <Buddy size={160} label={name.trim() || 'Your buddy'} />
      </div>
      <div className="mt-6">
        <Field label="Name your buddy" value={name} onChange={onChange} placeholder="e.g. Mochi" />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {['Mochi', 'Bean', 'Pip', 'Nori', 'Toffee'].map((n) => (
          <Chip key={n} label={n} selected={name === n} onClick={() => onChange(n)} />
        ))}
      </div>
    </div>
  )
}

type PairState = 'idle' | 'searching' | 'done'
export function PairingPanel({ buddyName, onPaired, initial }: { buddyName: string; onPaired: (m: 'NFC' | 'QR') => void; initial?: 'NFC' | 'QR' | null }) {
  const [method, setMethod] = useState<'NFC' | 'QR'>(initial ?? 'NFC')
  const [state, setState] = useState<PairState>('idle')

  useEffect(() => {
    if (state !== 'searching') return
    const t = window.setTimeout(() => setState('done'), 1400)
    return () => window.clearTimeout(t)
  }, [state])

  if (state === 'done')
    return (
      <div className="flex flex-col items-center text-center">
        <div className="relative">
          <Pouch size={180} />
          <span className="absolute -right-1 bottom-4 grid size-11 place-items-center rounded-full bg-teal text-athena">
            <Check />
          </span>
        </div>
        <h2 className="mt-4 text-[20px]">Pouch linked to {buddyName}</h2>
        <p className="mt-1 text-[14px] text-slate">Pairing confirmed (simulated). NFC and QR both open the same buddy chat.</p>
        <dl className="mt-4 w-full divide-y divide-fog rounded-card border-[0.75px] border-line text-[14px]">
          {[
            ['Linked using', method === 'NFC' ? 'NFC tap' : 'QR scan'],
            ['Opens', buddyName],
            ['Pouch ID', 'POUCH-••••-7Q2X'],
          ].map(([k, v]) => (
            <div key={k} className="flex min-h-11 items-center justify-between px-4">
              <dt className="text-slate">{k}</dt>
              <dd className="font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-5 w-full">
          <Btn onClick={() => onPaired(method)}>Continue</Btn>
        </div>
      </div>
    )

  return (
    <div>
      <Tabs
        label="Pairing method"
        value={method}
        onChange={(m) => {
          setMethod(m)
          setState('idle')
        }}
        tabs={[
          { id: 'NFC', label: 'Tap (NFC)' },
          { id: 'QR', label: 'Scan QR code' },
        ]}
      />

      <div className="mt-5 flex aspect-[4/3] flex-col items-center justify-center rounded-card bg-rose-50 px-6 text-center">
        {method === 'NFC' ? (
          <>
            <div className="relative grid h-24 w-24 place-items-center">
              <div className="grid size-20 place-items-center rounded-full border-[0.75px] border-dashed border-lavender bg-athena">
                <Glyph size={30} />
              </div>
            </div>
            <p className="mt-4 text-[15px] text-slate">{state === 'searching' ? 'Looking for your pouch…' : 'Hold the NFC tag on your care pouch near the top of your phone.'}</p>
          </>
        ) : (
          <>
            <div className="relative size-32 rounded-card border-[0.75px] border-dashed border-lavender bg-athena">
              {state === 'searching' && <div className="absolute inset-x-3 top-1/2 h-0.5 bg-teal-600" />}
              <div className="absolute inset-0 grid place-items-center text-[11px] font-bold tracking-wider text-slate">CAMERA</div>
            </div>
            <p className="mt-4 text-[15px] text-slate">{state === 'searching' ? 'Reading code…' : 'Point your camera at the QR label on your care pouch.'}</p>
          </>
        )}
      </div>

      <div className="mt-5">
        <Btn onClick={() => setState('searching')} disabled={state === 'searching'}>
          {state === 'searching' ? 'Connecting…' : method === 'NFC' ? 'Simulate pouch tap' : 'Simulate QR scan'}
        </Btn>
      </div>
    </div>
  )
}

export function ConsentForm({ value, onChange }: { value: Data['consent']; onChange: (v: Data['consent']) => void }) {
  return (
    <div className="space-y-5">
      <div className="space-y-3">
        {[
          ['You decide what’s shared', 'Your circle only sees messages you review and send. Check-ins and reflections are never shared.', 'circle'],
          ['Your data stays yours', 'Check-ins and reflections are stored for you. Delete them any time in Profile.', 'note'],
          ['Not medical advice', 'Comfort ideas and resources are general. If pain is severe or unusual, contact a health professional.', 'flower'],
        ].map(([t, d, icon]) => (
          <div key={t} className="flex gap-3 rounded-card border-[0.75px] border-line bg-athena p-4">
            <IconTile size={36} name={icon as IconName} />
            <div>
              <div className="text-[15px] font-semibold">{t}</div>
              <div className="mt-1 text-[13px] leading-relaxed text-slate">{d}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="divide-y divide-fog rounded-card border-[0.75px] border-line px-4">
        <Toggle checked={value.store} onChange={(store) => onChange({ ...value, store })} label="Save my check-in history" desc="Kept private on this device." />
        <Toggle checked={value.research} onChange={(research) => onChange({ ...value, research })} label="Contribute anonymous insights" desc="Optional. Helps improve suggestions for others." />
      </div>
      <Note>Prototype only — no real data is collected or sent.</Note>
    </div>
  )
}
