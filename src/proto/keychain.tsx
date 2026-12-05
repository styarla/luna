import { useEffect, useState, type ReactNode } from 'react'
import { REFLECTION_PROMPTS, feelLabel, type ReflectionAnswer } from './data'
import { useStore } from './store'
import { PairingPanel } from './forms'
import { Btn, Buddy, Card, Field, Dialog, Glyph, Header, Icon, LunaLogo, Note, Pouch, Screen, StatusLabel, Tabs } from './ui'

type P = { params?: Record<string, string> }
type Method = 'NFC' | 'QR'
type Phase = { k: 'idle' } | { k: 'reading'; m: Method } | { k: 'opening'; m: Method } | { k: 'nfcFail' } | { k: 'qrFail' } | { k: 'unpaired'; m: Method } | { k: 'pair'; m: Method } | { k: 'setup'; m: Method }

/* ---------------- 1. Keychain entry simulation (simulated hardware) ---------------- */
export function TapScreen() {
  const { d, set, go, startOnboarding, requireSignIn, toast, log, tapCondition: cond, setTapCondition: setCond } = useStore()
  const [phase, setPhase] = useState<Phase>({ k: 'idle' })

  // Opening the buddy only records how it was opened. It never contacts the circle.
  const open = (m: Method) => {
    log(`keychain:open:${m}`)
    set((c) => ({ ...c, lastOpen: { method: m, when: 'Just now' } }))
    if (!d.signedIn || cond === 'signedOut') {
      set((c) => ({ ...c, signedIn: false }))
      setCond('success')
      requireSignIn('keychain')
      return
    }
    go('keychain')
  }
  const openApp = () => (d.signedIn ? go('app') : requireSignIn('app'))

  // Recognised pouch: show a brief "opening" hand-off before the private chat (or sign-in) appears.
  useEffect(() => {
    if (phase.k !== 'opening') return
    const t = window.setTimeout(() => open(phase.m), 650)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  useEffect(() => {
    if (phase.k !== 'reading') return
    const m = phase.m
    const t = window.setTimeout(() => {
      if (!d.onboarded) return setPhase({ k: 'setup', m })
      // Simulated failures happen once so that "Try again" succeeds.
      if (cond === 'nfcFail' && m === 'NFC') return setCond('success'), log('keychain:error:nfc'), setPhase({ k: 'nfcFail' })
      if (cond === 'qrFail' && m === 'QR') return setCond('success'), log('keychain:error:qr'), setPhase({ k: 'qrFail' })
      if (cond === 'unpaired' || !d.paired) return setCond('success'), setPhase({ k: 'unpaired', m })
      setPhase({ k: 'opening', m })
    }, 1200)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  if (phase.k === 'pair')
    return (
      <Screen header={<Header title="Link pouch" onBack={() => setPhase({ k: 'unpaired', m: phase.m })} />}>
        <PairingPanel
          buddyName={d.buddyName}
          initial={phase.m}
          onPaired={(m) => {
            set((c) => ({ ...c, paired: m, pairedOn: 'Today' }))
            toast('Pouch linked')
            open(m)
          }}
        />
      </Screen>
    )

  const reading = phase.k === 'reading' || phase.k === 'opening'
  return (
    <div className="relative h-full">
      <Screen>
        <div className="text-[12px] font-bold tracking-wider text-slate uppercase">Simulated hardware</div>
        <h1 className="mt-1 text-[22px] leading-tight">Your care pouch</h1>
        <p className="mt-1 text-[14px] leading-relaxed text-slate">Hold your phone to the NFC tag on the pouch, or scan the QR label. Either one opens your private chat with your buddy.</p>

        <div className="mt-5 flex justify-center rounded-card bg-champagne/40 py-5">
          <Pouch size={300} labels highlight={reading ? phase.m : null} />
        </div>

        <div className="mt-5 space-y-3">
          <Btn onClick={() => setPhase({ k: 'reading', m: 'NFC' })} disabled={reading}>
            Simulate NFC Tap
          </Btn>
          <Btn variant="secondary" onClick={() => setPhase({ k: 'reading', m: 'QR' })} disabled={reading}>
            Simulate QR Scan
          </Btn>
        </div>

        <div className="mt-4">
          <Note>The tag only holds a link that opens your buddy chat. It stores no health data or names, and it isn’t a password. It also can’t tell what’s inside the pouch.</Note>
        </div>
      </Screen>

      {phase.k !== 'idle' && (
        <SystemSheet label={phase.k === 'reading' ? (phase.m === 'NFC' ? 'System NFC sheet' : 'System camera') : phase.k === 'opening' ? 'Luna' : 'Mobile web'} onDismiss={reading ? undefined : () => setPhase({ k: 'idle' })}>
          {phase.k === 'reading' && (
            <SheetBody icon="ping" title={phase.m === 'NFC' ? 'Ready to scan' : 'Scanning QR code…'} desc={phase.m === 'NFC' ? 'Hold your phone near the NFC tag on your pouch.' : 'Keep the QR label inside the frame.'} />
          )}
          {phase.k === 'opening' && <SheetBody icon="done" title="Pouch recognised" desc={`Opening your private chat with ${d.buddyName}…`} />}
          {phase.k === 'nfcFail' && (
            <SheetBody
              title="No pouch detected"
              desc="We couldn’t find the NFC tag."
              tips={['Hold the top of your phone against the NFC tag on the pouch', 'Remove thick phone cases', 'Check NFC is turned on in your phone settings']}
            >
              <Btn onClick={() => setPhase({ k: 'reading', m: 'NFC' })}>Try NFC again</Btn>
              <Btn variant="secondary" onClick={() => setPhase({ k: 'reading', m: 'QR' })}>
                Scan the QR code instead
              </Btn>
              <Btn variant="ghost" onClick={openApp}>
                Open the app instead
              </Btn>
            </SheetBody>
          )}
          {phase.k === 'qrFail' && (
            <SheetBody title="Couldn’t read the QR code" desc="The camera couldn’t read the QR label." tips={['Move somewhere with more light', 'Flatten the label so the code isn’t creased', 'Hold your phone about 15 cm away']}>
              <Btn onClick={() => setPhase({ k: 'reading', m: 'QR' })}>Try scanning again</Btn>
              <Btn variant="secondary" onClick={() => setPhase({ k: 'reading', m: 'NFC' })}>
                Tap with NFC instead
              </Btn>
              <Btn variant="ghost" onClick={openApp}>
                Open the app instead
              </Btn>
            </SheetBody>
          )}
          {phase.k === 'unpaired' && (
            <SheetBody title="This pouch isn’t linked yet" desc="We found a care pouch, but it isn’t linked to your account. Link it to chat with your buddy here.">
              <Btn onClick={() => setPhase({ k: 'pair', m: phase.m })}>Link this pouch</Btn>
              <Btn variant="ghost" onClick={openApp}>
                Open the app instead
              </Btn>
            </SheetBody>
          )}
          {phase.k === 'setup' && (
            <SheetBody title="Care pouch detected" desc="Let’s set up the app so your pouch can open your buddy chat.">
              <Btn onClick={() => startOnboarding('tap', phase.m)}>Set up</Btn>
              <Btn variant="ghost" onClick={() => setPhase({ k: 'idle' })}>
                Not now
              </Btn>
            </SheetBody>
          )}
        </SystemSheet>
      )}
    </div>
  )
}

function SystemSheet({ label, children, onDismiss }: { label: string; children: ReactNode; onDismiss?: () => void }) {
  return (
    <div className="absolute inset-0 z-30 flex flex-col justify-end bg-plum/40">
      <button type="button" aria-label="Dismiss" className="flex-1" onClick={onDismiss} disabled={!onDismiss} />
      <div className="max-h-[85%] overflow-y-auto rounded-t-shell border-t border-line bg-athena px-6 pt-3 pb-8 shadow-float">
        <div className="mx-auto h-1.5 w-10 rounded-full bg-stone" />
        <div className="mt-2 text-center font-semibold text-[12px] tracking-widest text-slate uppercase">{label}</div>
        {children}
      </div>
    </div>
  )
}

function SheetBody({ title, desc, tips, icon, children }: { title: string; desc: string; tips?: string[]; icon?: 'ping' | 'done'; children?: ReactNode }) {
  return (
    <div className="mt-5 flex flex-col items-center text-center">
      <div className="relative grid h-20 w-20 place-items-center">
        {icon && <span className="luna-ring absolute size-[72px] rounded-full bg-lavender/25" />}
        <div className={`relative grid size-[72px] place-items-center rounded-full ${icon === 'done' ? 'bg-teal-50 text-teal-600' : icon ? 'bg-champagne' : 'bg-rose-50'}`}>
          {icon === 'done' ? <Icon name="check" size={30} /> : icon ? <Glyph size={30} /> : <span className="text-[28px] font-bold text-burgundy">!</span>}
        </div>
      </div>
      <h2 className="mt-3 text-[20px]">{title}</h2>
      <p className="mt-1 text-[14px] text-slate">{desc}</p>
      {tips && (
        <ul className="mt-4 w-full space-y-2 rounded-card bg-wash p-4 text-left text-[14px] text-graphite">
          {tips.map((t) => (
            <li key={t} className="flex gap-2">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lavender" />
              {t}
            </li>
          ))}
        </ul>
      )}
      {children && <div className="mt-5 w-full space-y-2">{children}</div>}
    </div>
  )
}

/* ---------------- Sign-in required before private data ---------------- */
export function SignInScreen() {
  const { d, set, go, afterSignIn } = useStore()
  const [email, setEmail] = useState(d.email)
  const [pw, setPw] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (!busy) return
    const t = window.setTimeout(() => {
      set((c) => ({ ...c, signedIn: true, email: email || c.email }))
      go(afterSignIn)
    }, 900)
    return () => window.clearTimeout(t)
  }, [busy, email, afterSignIn, go, set])
  const fromKeychain = afterSignIn === 'keychain'
  return (
    <Screen
      footer={
        <>
          <Btn onClick={() => setBusy(true)} disabled={busy || !email.trim() || !pw}>
            {busy ? 'Signing in…' : 'Sign in'}
          </Btn>
          <Btn variant="secondary" onClick={() => setBusy(true)} disabled={busy}>
            Use Face ID (simulated)
          </Btn>
        </>
      }
    >
      <LunaLogo size={32} />
      <div className="mt-6">
        <StatusLabel tone="info" icon="flower">
          Sign-in required
        </StatusLabel>
      </div>
      <h1 className="mt-3 text-[22px] leading-tight">Sign in to continue</h1>
      <p className="mt-3 text-[15px] leading-relaxed text-slate">
        {fromKeychain
          ? 'Your pouch opened this page, but a tag isn’t a password. Sign in to chat with your buddy and see your circle.'
          : 'Sign in to see your kit, reminders and circle.'}
      </p>
      <div className="mt-6 space-y-4">
        <Field label="Email" value={email} onChange={setEmail} placeholder="you@example.com" type="email" />
        <Field label="Password" value={pw} onChange={setPw} placeholder="••••••••" type="password" />
      </div>
      <div className="mt-5">
        <Note>Lost your pouch? Whoever finds it can’t see your private data without signing in. You can unlink it any time in Profile.</Note>
      </div>
      <div className="mt-4">
        <Btn variant="ghost" onClick={() => go('selector')}>
          Close
        </Btn>
      </div>
    </Screen>
  )
}

export function AnswerList({ answers, onEdit }: { answers: ReflectionAnswer[]; onEdit?: (promptId: string) => void }) {
  return (
    <div className="space-y-3">
      {answers.map((a) => {
        const p = REFLECTION_PROMPTS.find((x) => x.id === a.promptId)
        const body = (
          <>
            <div className="text-[13px] text-slate">{p?.q}</div>
            {a.choices.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {a.choices.map((c) => (
                  <span key={c} className="rounded-pill bg-champagne px-3 py-1 text-[13px] font-semibold">
                    {c}
                  </span>
                ))}
              </div>
            )}
            {a.text && <div className="t-message mt-2">“{a.text}”</div>}
          </>
        )
        return onEdit ? (
          <Card key={a.promptId} onClick={() => onEdit(a.promptId)}>
            {body}
            <div className="t-link mt-2 text-[12px]">Edit</div>
          </Card>
        ) : (
          <Card key={a.promptId}>{body}</Card>
        )
      })}
    </div>
  )
}

/* ---------------- Saved check-ins & reflections (view / delete only) ---------------- */
export function SavedScreen({ params }: P) {
  const { d, set, pop, push, surface, toast } = useStore()
  const [tab, setTab] = useState<'reflections' | 'checkins'>(params?.tab === 'checkins' ? 'checkins' : 'reflections')
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const confirming = d.checkins.find((x) => x.id === confirmId)
  const emptyHint = surface === 'keychain' ? `Start one in your chat with ${d.buddyName} whenever you like.` : `Tap or scan your care pouch to chat with ${d.buddyName} and start one.`
  return (
    <Screen header={<Header title="Saved" onBack={pop} />}>
      <Tabs
        label="Saved items"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'reflections', label: `Reflections (${d.reflections.length})` },
          { id: 'checkins', label: `Check-ins (${d.checkins.length})` },
        ]}
      />
      <p className="mt-3 text-[13px] text-slate">Only you can see these.</p>

      <div className="mt-4 space-y-3">
        {tab === 'reflections' &&
          (d.reflections.length ? (
            d.reflections.map((r) => {
              const first = r.answers[0]
              const preview = first ? first.text || first.choices.join(', ') : ''
              return (
                <Card key={r.id} onClick={() => push('reflectionView', { id: r.id })}>
                  <div className="flex items-center justify-between text-[13px] text-slate">
                    <span>{r.when}</span>
                    <span>
                      {r.answers.length} {r.answers.length === 1 ? 'prompt' : 'prompts'}
                    </span>
                  </div>
                  <div className="mt-1 line-clamp-2 text-[15px]">{preview}</div>
                </Card>
              )
            })
          ) : (
            <Card dashed>
              <div className="text-[15px] font-semibold">No saved reflections</div>
              <div className="mt-1 text-[13px] text-slate">{emptyHint}</div>
            </Card>
          ))}

        {tab === 'checkins' &&
          (d.checkins.length ? (
            d.checkins.map((c) => (
              <Card key={c.id}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="text-[13px] text-slate">{c.when}</div>
                    <div className="mt-1 text-[15px] font-semibold">{feelLabel(c.feeling)}</div>
                    <div className="text-[13px] text-slate">{[c.location, c.impact, c.need].filter(Boolean).join(' · ') || 'Other questions skipped'}</div>
                    {c.note && <div className="mt-1 text-[14px]">“{c.note}”</div>}
                  </div>
                  <Btn variant="secondary" size="sm" label={`Delete check-in from ${c.when}`} onClick={() => setConfirmId(c.id)}>
                    Delete
                  </Btn>
                </div>
              </Card>
            ))
          ) : (
            <Card dashed>
              <div className="text-[15px] font-semibold">No saved check-ins</div>
              <div className="mt-1 text-[13px] text-slate">{emptyHint}</div>
            </Card>
          ))}
      </div>
      {confirming && (
        <Dialog
          title="Delete this check-in?"
          onClose={() => setConfirmId(null)}
          actions={
            <>
              <Btn
                onClick={() => {
                  set((cur) => ({ ...cur, checkins: cur.checkins.filter((x) => x.id !== confirming.id) }))
                  setConfirmId(null)
                  toast('Check-in deleted')
                }}
              >
                Delete check-in
              </Btn>
              <Btn variant="secondary" onClick={() => setConfirmId(null)}>
                Keep it
              </Btn>
            </>
          }
        >
          This can’t be undone. It was only ever visible to you.
        </Dialog>
      )}
    </Screen>
  )
}

export function ReflectionView({ params }: P) {
  const { d, set, pop, toast, log } = useStore()
  const r = d.reflections.find((x) => x.id === params?.id)
  const [confirm, setConfirm] = useState(false)
  useEffect(() => {
    log('reflection:reviewed')
  }, [log])
  if (!r)
    return (
      <Screen header={<Header onBack={pop} />}>
        <p className="text-slate">This reflection was deleted.</p>
      </Screen>
    )
  return (
    <Screen header={<Header title="Reflection" onBack={pop} />}>
      <div className="text-[13px] text-slate">
        {r.when}
        {r.afterCheckin ? ' · after a check-in' : ''}
      </div>
      <div className="mt-4">
        <AnswerList answers={r.answers} />
      </div>
      <div className="mt-8">
        <Btn variant="secondary" onClick={() => setConfirm(true)}>
          Delete reflection
        </Btn>
        {confirm && (
          <Dialog
            title={`Delete this reflection?`}
            onClose={() => setConfirm(false)}
            actions={
              <>
                <Btn
                onClick={() => {
                  set((c) => ({ ...c, reflections: c.reflections.filter((x) => x.id !== r.id) }))
                  toast('Reflection deleted')
                  pop()
                }}
              >
                Delete
              </Btn>
                <Btn variant="secondary" onClick={() => setConfirm(false)}>
                  Cancel
                </Btn>
              </>
            }
          >
            This can’t be undone.
          </Dialog>
        )}
      </div>
    </Screen>
  )
}
