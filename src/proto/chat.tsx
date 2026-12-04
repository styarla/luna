import { useEffect, useRef, useState, type FormEvent } from 'react'
import { FEEL_SCALE, IMPACTS, LOCATIONS, NEEDS, REFLECTION_PROMPTS, feelLabel, uid } from './data'
import { useStore } from './store'
import { asset } from './assets'
import { Btn, BuddyAvatar, ChatBubble, Dialog, Icon, StatusLabel } from './ui'

/**
 * Buddy chatroom: a deterministic, scripted conversation (no AI, no medical advice).
 * Reached only through the pouch (simulated NFC tap / QR scan). Nothing typed or chosen here
 * is shared with the circle; the only way out is a support request the user reviews and confirms.
 */

type Msg = { id: string; from: 'buddy' | 'user' | 'system' | 'summary' | 'saved'; text: string; time: string; title?: string; rows?: [string, string][] }
type Q = { label: string; act: string; secondary?: boolean }
type Step = 'none' | 'greet' | 'more' | 'ci' | 'rf' | 'other'
type Draft = Record<string, { choices: string[]; text: string }>

const first = (n: string) => n.split(' ')[0]
const CI_QS = [
  { q: 'How intense is your discomfort right now?', opts: FEEL_SCALE.map((f) => f.label) },
  { q: 'Where are you?', opts: LOCATIONS },
  { q: 'How is this affecting your day?', opts: IMPACTS },
  { q: 'Is there something you need right now?', opts: NEEDS.map((n) => n.id) },
]
const ACKS = ['Thank you for telling me.', 'Okay.', 'I hear you.']
const GREET: Q[] = [
  { label: 'I’m okay', act: 'g:okay' },
  { label: 'I’m uncomfortable', act: 'g:cramps' },
  { label: 'It’s been a difficult day', act: 'g:hard' },
  { label: 'I want to talk', act: 'g:talk' },
]
const GREET_REPLY: Record<string, string> = { okay: 'I’m glad to hear that.', cramps: 'I’m sorry you’re uncomfortable.', hard: 'That sounds really hard. Thank you for telling me.', talk: 'Of course. I’m listening.' }
const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const MORE: Q[] = [
  { label: 'Yes, let’s check in.', act: 'ciStart' },
  { label: 'I’d like to reflect.', act: 'rfStart' },
  { label: 'I need some support.', act: 'support' },
  { label: 'Maybe later.', act: 'later', secondary: true },
]

export function BuddyChat() {
  const { d } = useStore()
  const [run, setRun] = useState(0)
  // First open from the pouch: a short, calm hand-off before the conversation begins.
  const [intro, setIntro] = useState<'show' | 'fade' | 'gone'>(() => (reducedMotion() ? 'gone' : 'show'))
  useEffect(() => {
    if (intro === 'gone') return
    const t = window.setTimeout(() => setIntro(intro === 'show' ? 'fade' : 'gone'), intro === 'show' ? 750 : 320)
    return () => window.clearTimeout(t)
  }, [intro])
  return (
    <div className="relative h-full">
      <Chat key={run} restart={() => setRun((r) => r + 1)} introDelay={run === 0 && intro !== 'gone' ? 800 : 0} />
      {intro !== 'gone' && (
        <div aria-hidden={intro === 'fade'} className={`absolute inset-0 z-30 flex flex-col items-center justify-center bg-athena px-8 text-center transition-opacity duration-300 ${intro === 'fade' ? 'opacity-0' : 'opacity-100'}`}>
          <div className="relative grid place-items-center">
            <span className="luna-ring absolute size-40 rounded-full bg-lavender/20" />
            <div className="luna-splash">
              <BuddyAvatar size={160} />
            </div>
          </div>
          <h2 className="mt-5 text-[20px]">{d.buddyName}</h2>
          <p className="mt-1 text-[13px] text-slate">Opening your private chat…</p>
          <p className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-bold tracking-wider text-slate uppercase">
            <Icon name="check" size={12} /> Only you can see this
          </p>
        </div>
      )}
    </div>
  )
}

function Chat({ restart, introDelay }: { restart: () => void; introDelay: number }) {
  const { d, set, push, go, log } = useStore()
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [typing, setTyping] = useState(false)
  const [quick, setQuick] = useState<Q[]>([])
  const [reflOpts, setReflOpts] = useState<string[] | null>(null)
  const [step, setStep] = useState<Step>('none')
  const [ended, setEnded] = useState(false)
  const [paused, setPaused] = useState(false)
  const [sel, setSel] = useState<string[]>([])
  const [text, setText] = useState('')
  const [picked, setPicked] = useState<string | null>(null)
  const [confirmExit, setConfirmExit] = useState(false)
  const scroller = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])
  const clock = useRef(0)
  const ci = useRef({ feeling: null as number | null, location: null as string | null, impact: null as string | null, need: null as string | null, note: '', i: 0, pending: false, saved: false })
  const rf = useRef({ i: 0, draft: {} as Draft, pending: false })
  const name = d.buddyName

  useEffect(() => {
    const t = scroller.current
    if (t) t.scrollTo({ top: t.scrollHeight, behavior: reducedMotion() ? 'auto' : 'smooth' })
  }, [msgs, typing, quick, reflOpts, paused, ended])

  const later = (fn: () => void, ms: number) => void timers.current.push(window.setTimeout(fn, ms))
  const stamp = () => {
    const mins = 9 * 60 + 41 + Math.floor(clock.current++ / 2)
    const h = Math.floor(mins / 60)
    return `${h % 12 || 12}:${String(mins % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
  }
  const add = (m: Omit<Msg, 'id' | 'time'>) => setMsgs((x) => [...x, { ...m, id: uid(), time: stamp() }])
  /** Buddy “types”, then posts each line; `after` runs once the last line has landed. */
  const say = (lines: string[], after?: () => void) => {
    setQuick([])
    setReflOpts(null)
    setTyping(true)
    lines.forEach((l, i) =>
      later(() => {
        add({ from: 'buddy', text: l })
        if (i < lines.length - 1) setTyping(true)
      }, 700 * (i + 1)),
    )
    later(() => {
      setTyping(false)
      after?.()
    }, 700 * lines.length + 30)
  }

  const menuQuick = (): Q[] => [
    { label: ci.current.saved || ci.current.pending ? 'Check in again' : 'Start a check-in', act: 'ciStart' },
    { label: 'Reflect on my day', act: 'rfStart' },
    { label: 'Reach out to My Circle', act: 'support' },
    { label: 'See what I’ve saved', act: 'saved' },
    { label: 'End conversation', act: 'end', secondary: true },
  ]
  const menu = (lead: string[]) =>
    say([...lead, 'Is there anything else you’d like to do?'], () => {
      setStep('other')
      setQuick(menuQuick())
    })

  /* ----- check-in ----- */
  const askCi = (i: number, ack?: string) => {
    if (i >= CI_QS.length) return finishCi()
    const q = CI_QS[i]
    say([`${ack ? `${ack} ` : ''}${q.q}`], () => {
      ci.current.i = i
      setStep('ci')
      setQuick([...q.opts.map((o, k) => ({ label: o, act: `ci:${i}:${k}` })), { label: 'Skip', act: 'ciSkip', secondary: true }])
    })
  }
  const finishCi = () => {
    const a = ci.current
    if (a.feeling === null && !a.location && !a.impact && !a.need && !a.note) return menu(['No problem, we can skip it. Nothing was saved.'])
    a.pending = true
    log('checkin:summary')
    say(['Thank you. Here’s what I heard.'], () => {
      add({
        from: 'summary',
        text: '',
        title: 'Your check-in',
        rows: [
          ['Discomfort', a.feeling === null ? 'Skipped' : feelLabel(a.feeling)],
          ['Where', a.location ?? 'Skipped'],
          ['Effect on your day', a.impact ?? 'Skipped'],
          ['What would help', a.need ?? 'Skipped'],
          ...(a.note ? ([['Your words', a.note]] as [string, string][]) : []),
        ],
      })
      say(['What would you like to do with it?'], () => {
        setStep('other')
        setQuick([
          { label: 'Save Check-in', act: 'ciSave' },
          { label: 'Reflect on My Day', act: 'rfStart' },
          { label: 'Reach Out to My Circle', act: 'support' },
          { label: 'End Conversation', act: 'end', secondary: true },
        ])
      })
    })
  }
  const saveCi = () => {
    const a = ci.current
    log(`checkin:saved:${a.location ?? 'none'}`)
    set((c) => ({ ...c, checkins: [{ id: uid(), when: 'Just now', feeling: a.feeling, location: a.location, need: a.need, impact: a.impact, note: a.note || undefined }, ...c.checkins] }))
    a.pending = false
    a.saved = true
    add({ from: 'saved', text: 'Check-in saved', title: 'checkins' })
  }

  /* ----- reflection ----- */
  const askRf = (i: number) => {
    if (i >= REFLECTION_PROMPTS.length) return finishRf()
    const p = REFLECTION_PROMPTS[i]
    say([p.q], () => {
      rf.current.i = i
      setStep('rf')
      setSel([])
      setReflOpts(p.options)
      setQuick([{ label: 'Skip', act: 'rfSkip', secondary: true }])
    })
  }
  const answered = () => REFLECTION_PROMPTS.filter((p) => rf.current.draft[p.id] && (rf.current.draft[p.id].choices.length || rf.current.draft[p.id].text))
  const finishRf = () => {
    const done = answered()
    if (!done.length) return menu(['That’s okay, we’ll skip it. Nothing was saved.'])
    rf.current.pending = true
    say(['Thank you for sharing that. Here’s your reflection.'], () => {
      add({ from: 'summary', text: '', title: 'Your reflection', rows: done.map((p) => [p.q, [...rf.current.draft[p.id].choices, rf.current.draft[p.id].text].filter(Boolean).join(' · ')] as [string, string]) })
      say(['Would you like to save it? It stays private to you.'], () => {
        setStep('other')
        setQuick([
          { label: 'Save Reflection', act: 'rfSave' },
          { label: 'Discard', act: 'rfDiscard', secondary: true },
        ])
      })
    })
  }
  const saveRf = () => {
    const answers = answered().map((p) => ({ promptId: p.id, choices: rf.current.draft[p.id].choices, text: rf.current.draft[p.id].text }))
    log('reflection:saved')
    set((c) => ({ ...c, reflections: [{ id: uid(), when: 'Just now', answers, afterCheckin: ci.current.saved || ci.current.pending }, ...c.reflections] }))
    rf.current.pending = false
    add({ from: 'saved', text: 'Reflection saved', title: 'reflections' })
  }
  const submitRf = () => {
    const p = REFLECTION_PROMPTS[rf.current.i]
    const t = text.trim()
    if (!sel.length && !t) return
    add({ from: 'user', text: [...sel, t].filter(Boolean).join(' · ') })
    rf.current.draft[p.id] = { choices: sel, text: t }
    setSel([])
    setText('')
    askRf(rf.current.i + 1)
  }

  /* ----- ending ----- */
  const finalEnd = (lead: string[] = []) =>
    say([...lead, 'Take care of yourself. Tap your pouch whenever you’d like to talk again.'], () => {
      setEnded(true)
      setQuick([])
    })

  /* ----- quick-reply dispatcher ----- */
  const act = (a: string) => {
    const [k, x, y] = a.split(':')
    if (k === 'g') return say([GREET_REPLY[x], 'I’m here with you. Would you like to tell me a little more?'], () => (setStep('more'), setQuick(MORE)))
    if (k === 'ciStart') {
      Object.assign(ci.current, { feeling: null, location: null, impact: null, need: null, note: '', pending: false, saved: false })
      return say(['Okay. A few quick questions, one at a time. Skip any you like.'], () => askCi(0))
    }
    if (k === 'ci') {
      const i = Number(x)
      const v = CI_QS[i].opts[Number(y)]
      if (i === 0) ci.current.feeling = FEEL_SCALE[Number(y)].v
      if (i === 1) ci.current.location = v
      if (i === 2) ci.current.impact = v
      if (i === 3) ci.current.need = v
      return askCi(i + 1, ACKS[i])
    }
    if (k === 'ciSkip') return askCi(ci.current.i + 1)
    if (k === 'ciSave') {
      saveCi()
      return menu(['Saved. It stays private, only you can see it.'])
    }
    if (k === 'rfStart') {
      rf.current = { i: 0, draft: {}, pending: false }
      return say(['Let’s take a quiet moment. I’ll ask a few things, one at a time. Skip anything you like.'], () => askRf(0))
    }
    if (k === 'rfSkip') return askRf(rf.current.i + 1)
    if (k === 'rfSave') {
      saveRf()
      return menu(['Saved. You can read it again, or delete it, any time under “Saved”.'])
    }
    if (k === 'rfDiscard') {
      rf.current.pending = false
      return menu(['No problem. I’ve let that go.'])
    }
    if (k === 'support')
      return say(['Would you like me to help you reach out to someone you trust?', 'I won’t share anything from our chat, including your check-in or reflections. You choose every word.'], () => {
        setStep('other')
        setQuick([
          { label: 'Yes, help me reach out', act: 'supYes' },
          { label: 'Just open My Circle', act: 'circle' },
          { label: 'Not right now', act: 'supNo', secondary: true },
        ])
      })
    if (k === 'supYes') {
      const active = d.members.filter((m) => m.status === 'active')
      if (!active.length)
        return say(['Your circle is empty so far. You can invite someone you trust in My Circle.'], () =>
          setQuick([
            { label: 'Open My Circle', act: 'circle' },
            { label: 'Not right now', act: 'supNo', secondary: true },
          ]),
        )
      return say(['Who would you like to reach out to?'], () => setQuick([...active.map((m) => ({ label: `${first(m.name)} · ${m.relation}`, act: `to:${m.id}` })), { label: 'Not right now', act: 'supNo', secondary: true }]))
    }
    if (k === 'to') {
      const m = d.members.find((z) => z.id === x)
      return say([`Okay. I’ll open a message to ${m ? first(m.name) : 'them'}. You’ll see exactly what’s being sent before anything goes out.`], () => {
        push('request', { to: x })
        setQuick(menuQuick())
      })
    }
    if (k === 'circle') {
      push('circle')
      return setQuick(menuQuick())
    }
    if (k === 'supNo') return menu(['No pressure. I’m here if you change your mind.'])
    if (k === 'later') return menu(['No pressure at all. I’m here whenever you want me.'])
    if (k === 'saved') {
      push('saved', { tab: 'reflections' })
      return setQuick(menuQuick())
    }
    if (k === 'end') {
      if (ci.current.pending || rf.current.pending)
        return say(['You have something I haven’t saved yet. Would you like to save it before you go?'], () =>
          setQuick([
            { label: 'Save and end', act: 'endSave' },
            { label: 'End without saving', act: 'endNow' },
            { label: 'Keep chatting', act: 'keep', secondary: true },
          ]),
        )
      return finalEnd()
    }
    if (k === 'endSave') {
      if (ci.current.pending) saveCi()
      if (rf.current.pending) saveRf()
      return finalEnd(['Saved.'])
    }
    if (k === 'endNow') return finalEnd(['Okay, nothing was saved.'])
    if (k === 'keep') return menu(['Of course.'])
  }

  // The tapped chip highlights for a moment before the reply is sent, so the choice feels acknowledged.
  const choose = (q: Q) => {
    if (picked) return
    setPicked(q.act + q.label)
    later(
      () => {
        setPicked(null)
        add({ from: 'user', text: q.label })
        setQuick([])
        act(q.act)
      },
      reducedMotion() ? 0 : 220,
    )
  }
  const interrupt = () => {
    timers.current.forEach(window.clearTimeout)
    timers.current = []
    setTyping(false)
    setPicked(null)
  }
  const openApp = () => (ci.current.pending || rf.current.pending ? setConfirmExit(true) : go('app'))

  /* ----- greeting ----- */
  useEffect(() => {
    later(() => say(['Hey, I’m here. How are you feeling today?'], () => (setStep('greet'), setQuick(GREET))), introDelay)
    return () => timers.current.forEach(window.clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const busy = typing || ended || paused
  const onSend = (e: FormEvent) => {
    e.preventDefault()
    const t = text.trim()
    if (busy) return
    if (step === 'rf') return submitRf()
    if (!t) return
    add({ from: 'user', text: t })
    setText('')
    setQuick([])
    if (step === 'ci') {
      const i = ci.current.i
      if (i === 0) ci.current.note = t
      if (i === 1) ci.current.location = t
      if (i === 2) ci.current.impact = t
      if (i === 3) ci.current.need = t
      return askCi(i + 1, ACKS[i])
    }
    if (step === 'greet' || step === 'more') return say(['Thank you for telling me.', 'I’m here with you. Would you like to tell me a little more?'], () => (setStep('more'), setQuick(MORE)))
    menu(['Thank you for telling me. I can’t give medical advice, but I can help you check in, reflect, or reach someone you trust.'])
  }

  const hint = step === 'rf' ? 'Add your own words (optional)…' : 'Type a reply (optional)…'
  const status = ended ? 'Conversation ended' : paused ? 'Paused' : typing ? `${name} is typing…` : 'Private chat · only you'
  const pauseOrResume = () => {
    if (paused) {
      setPaused(false)
      add({ from: 'system', text: 'Resumed' })
    } else {
      setPaused(true)
      add({ from: 'system', text: 'Conversation paused. Nothing is lost.' })
    }
  }
  const headBtn = 'min-h-11 rounded-pill border-[0.75px] border-line px-3.5 text-[11px] font-bold tracking-wide text-graphite uppercase transition active:bg-champagne'
  return (
    <div className="flex h-full min-h-0 flex-col bg-athena">
      <header className="flex shrink-0 items-center gap-3 border-b border-fog px-4 py-2.5">
        <span className={typing ? 'luna-breathe' : ''}>
          <BuddyAvatar size={44} />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[16px] leading-tight">{name}</h1>
          <div className="truncate text-[12px] text-slate" aria-live="polite">
            {status}
          </div>
        </div>
        {!ended && (
          <>
            <button type="button" onClick={pauseOrResume} className={headBtn}>
              {paused ? 'Resume' : 'Pause'}
            </button>
            <button
              type="button"
              onClick={() => {
                interrupt()
                setPaused(false)
                choose({ label: 'End conversation', act: 'end' })
              }}
              className={headBtn}
            >
              End
            </button>
          </>
        )}
      </header>
      <nav aria-label="Chat shortcuts" className="flex shrink-0 items-center gap-2 border-b border-fog bg-wash px-4 py-2">
        <Btn size="sm" variant="secondary" onClick={() => push('circle')} className="flex-1">
          My Circle
        </Btn>
        <Btn size="sm" variant="secondary" onClick={() => push('saved', { tab: 'reflections' })} className="flex-1">
          Saved
        </Btn>
        <Btn size="sm" variant="secondary" onClick={openApp} className="flex-1">
          Open app
        </Btn>
      </nav>

      <div ref={scroller} className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4" role="log" aria-live="polite" aria-label={`Chat with ${name}`}>
        <div className="flex justify-center">
          <StatusLabel tone="neutral">Today</StatusLabel>
        </div>
        <div className="mx-auto max-w-72 rounded-chip border border-dashed border-line px-3 py-2 text-center text-[12px] leading-snug text-slate">
          Opened via {d.lastOpen?.method ?? d.paired ?? 'NFC'} · Your circle isn’t notified. Nothing here is shared unless you choose.
        </div>
        {msgs.map((m) => (
          <Bubble key={m.id} m={m} onOpenSaved={(tab) => push('saved', { tab })} />
        ))}
        {typing && (
          <div className="luna-rise">
            <ChatBubble from="buddy" avatarClass="luna-breathe">
              <span role="status" className="flex h-5 items-center gap-1.5">
                {[0, 160, 320].map((delay) => (
                  <span key={delay} aria-hidden className="luna-dot size-2 rounded-full bg-lavender" style={{ animationDelay: `${delay}ms` }} />
                ))}
                <span className="sr-only">{name} is typing</span>
              </span>
            </ChatBubble>
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-fog bg-athena px-4 pt-3 pb-4">
        {ended ? (
          <div className="space-y-2">
            <div className="text-center text-[14px] text-slate">Conversation ended</div>
            <Btn onClick={restart}>Start a new conversation</Btn>
            <Btn variant="secondary" onClick={() => go('app')}>
              Open the app
            </Btn>
          </div>
        ) : paused ? (
          <div className="space-y-2">
            <div className="text-center text-[14px] text-slate">Paused. Come back whenever you’re ready.</div>
            <Btn onClick={pauseOrResume}>Resume conversation</Btn>
          </div>
        ) : (
          <>
            <div className="max-h-48 overflow-y-auto">
              {!typing && reflOpts && <div className="mb-2 text-[12px] text-slate">Pick any that fit, then tap Send.</div>}
              {!typing && (
                <div className="flex flex-wrap gap-2" aria-label="Quick replies">
                  {reflOpts?.map((o, i) => (
                    <QuickChip key={o} i={i} label={o} on={sel.includes(o)} onClick={() => setSel(sel.includes(o) ? sel.filter((x) => x !== o) : [...sel, o])} />
                  ))}
                  {quick.map((q, i) => (
                    <QuickChip key={q.act + q.label} i={i} label={q.label} secondary={q.secondary} on={picked === q.act + q.label} disabled={!!picked} onClick={() => choose(q)} />
                  ))}
                </div>
              )}
            </div>
            <form onSubmit={onSend} className="mt-3 flex items-center gap-2.5">
              <input value={text} onChange={(e) => setText(e.target.value.slice(0, 280))} disabled={busy} placeholder={typing ? `${name} is typing…` : hint} aria-label="Type a reply" className="h-11 min-w-0 flex-1 rounded-pill border-[0.5px] border-ink bg-athena px-4 text-[14px] outline-none placeholder:text-line focus:ring-2 focus:ring-teal disabled:bg-wash" />
              <button type="submit" aria-label="Send" disabled={busy || (step === 'rf' ? !sel.length && !text.trim() : !text.trim())} className="grid size-11 shrink-0 place-items-center rounded-full transition active:scale-95 disabled:opacity-35">
                <img src={asset('eb00a.svg')} alt="" aria-hidden className="size-8" />
              </button>
            </form>
          </>
        )}
      </div>

      {confirmExit && (
        <Dialog
          title="Leave without saving?"
          onClose={() => setConfirmExit(false)}
          actions={
            <>
              <Btn
                onClick={() => {
                  if (ci.current.pending) saveCi()
                  if (rf.current.pending) saveRf()
                  go('app')
                }}
              >
                Save and open app
              </Btn>
              <Btn variant="secondary" onClick={() => go('app')}>
                Leave without saving
              </Btn>
              <Btn variant="ghost" onClick={() => setConfirmExit(false)}>
                Stay in chat
              </Btn>
            </>
          }
        >
          You have a check-in or reflection that isn’t saved yet. Nothing is shared with anyone.
        </Dialog>
      )}
    </div>
  )
}

function QuickChip({ label, on, secondary, i, onClick, disabled }: { label: string; on?: boolean; secondary?: boolean; i: number; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={disabled && !on}
      onClick={onClick}
      style={{ animationDelay: `${i * 45}ms` }}
      className={`luna-rise inline-flex min-h-11 items-center gap-1.5 rounded-pill border-[0.5px] px-4 py-2 text-left text-[14px] leading-snug transition duration-200 active:scale-[0.97] disabled:opacity-40 ${
        on ? 'border-ink bg-champagne font-bold' : secondary ? 'border-dashed border-line bg-athena text-slate' : 'border-ink bg-athena active:bg-champagne/50'
      }`}
    >
      {on && <Icon name="check" size={14} />}
      {label}
    </button>
  )
}

function Bubble({ m, onOpenSaved }: { m: Msg; onOpenSaved: (tab: string) => void }) {
  if (m.from === 'system')
    return (
      <div className="luna-rise text-center text-[12px] text-slate">
        {m.text} · {m.time}
      </div>
    )
  if (m.from === 'saved')
    return (
      <div className="luna-rise flex items-center justify-center gap-2">
        <StatusLabel tone="success" icon="check">
          {m.text} · private to you
        </StatusLabel>
        <button type="button" onClick={() => onOpenSaved(m.title ?? 'reflections')} className="t-link min-h-11 px-1 text-[12px]">
          View
        </button>
      </div>
    )
  if (m.from === 'summary')
    return (
      <div className="luna-rise flex items-end gap-2">
        <div className="w-8 shrink-0" />
        <div className="max-w-[88%]">
          <div className="rounded-card rounded-bl-none border-[0.75px] border-teal bg-athena p-4">
            <h4 className="text-[12px] font-bold tracking-wider text-slate uppercase">{m.title}</h4>
            <dl className="mt-3 space-y-2.5">
              {m.rows?.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[12px] text-slate">{k}</dt>
                  <dd className={`text-[14px] ${v === 'Skipped' ? 'text-slate italic' : 'font-semibold'}`}>{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-3 text-[12px] text-slate">Private to you. Not shared.</div>
          </div>
          <div className="mt-1 px-1 text-[11px] text-slate">{m.time}</div>
        </div>
      </div>
    )
  const mine = m.from === 'user'
  return (
    <div className="luna-rise">
      <ChatBubble from={mine ? 'me' : 'buddy'}>{m.text}</ChatBubble>
      <div className={`mt-1 text-[11px] text-slate ${mine ? 'pr-10 text-right' : 'pl-10'}`}>{m.time}</div>
    </div>
  )
}
