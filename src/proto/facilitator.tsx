import { useState } from 'react'
import { TEST_SCENARIOS } from './scenarios'
import { useStore, type TapCondition } from './store'
import { Check } from './ui'

const CONDITIONS: [TapCondition, string][] = [
  ['success', 'Works normally'],
  ['nfcFail', 'NFC not detected'],
  ['qrFail', 'QR scan fails'],
  ['unpaired', 'Pouch not paired'],
  ['signedOut', 'Signed out'],
]

const SURFACE_LABEL: Record<string, string> = {
  friend: 'Simulated · trusted friend’s phone',
  onboarding: 'Onboarding',
  signin: 'Sign-in required',
  tap: 'Route B · Care pouch (tap / scan)',
  keychain: 'Route B · Buddy chat',
  app: 'Route A · App',
}

/** Facilitator-only controls. Always rendered outside the simulated device. */
export function FacilitatorPanel({ onClose }: { onClose?: () => void }) {
  const {
    d,
    set,
    surface,
    go,
    events,
    testId,
    tapCondition,
    setTapCondition,
    autoReply,
    setAutoReply,
    openFriend,
    receiveGesture,
    toast,
    testUser,
    switchTestUser,
    flowerSendError,
    setFlowerSendError,
    setNotifOpen,
  } = useStore()
  const sc = TEST_SCENARIOS.find((s) => s.id === testId)
  const waiting = d.requests.find((r) => r.status === 'sent' && d.members.some((m) => m.id === r.toId))
  const waitingTo = waiting && d.members.find((m) => m.id === waiting.toId)
  const sender = d.members.find((m) => m.status === 'active' && m.canMessage)
  const pending = d.members.filter((m) => m.status === 'pending')
  const btn = 'min-h-11 w-full rounded-xl border border-neutral-500 px-3 text-left text-[14px] font-medium text-white hover:bg-neutral-700 disabled:opacity-40'

  return (
    <aside aria-label="Facilitator controls" className="flex h-full flex-col gap-4 overflow-y-auto bg-neutral-800 p-5 text-[14px] text-neutral-100">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[12px] tracking-widest text-neutral-300 uppercase">Facilitator</span>
        {onClose && (
          <button type="button" onClick={onClose} className="min-h-10 rounded-lg px-3 underline">
            Close
          </button>
        )}
      </div>
      <div className="rounded-xl bg-neutral-900 px-3 py-2 font-mono text-[12px] text-neutral-200">{SURFACE_LABEL[surface] ?? surface}</div>

      {sc ? (
        <section>
          <div className="text-[12px] text-neutral-300 uppercase">Scenario {sc.id.slice(1)}</div>
          <div className="mt-0.5 text-[17px] font-bold text-white">{sc.title}</div>
          <p className="mt-2 rounded-xl border border-neutral-600 p-3 leading-relaxed text-neutral-100">“{sc.task}”</p>
          <ul className="mt-3 space-y-2" aria-label="Success criteria">
            {sc.checks.map((c) => {
              const ok = c.pass(events)
              return (
                <li key={c.label} className="flex items-start gap-2">
                  <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded border ${ok ? 'border-white bg-white text-neutral-900' : 'border-neutral-400'}`}>{ok && <Check />}</span>
                  <span className={ok ? 'text-white' : 'text-neutral-300'}>
                    {c.label}
                    {c.optional && ' (optional)'}
                  </span>
                </li>
              )
            })}
          </ul>
          {sc.checks.filter((c) => !c.optional).every((c) => c.pass(events)) && <div className="mt-3 rounded-xl bg-white px-3 py-2 font-semibold text-neutral-900">Task complete</div>}
        </section>
      ) : (
        <p className="text-neutral-300">Free exploration — no scenario selected.</p>
      )}

      {surface === 'tap' && (
        <section>
          <div className="text-[12px] text-neutral-300 uppercase">Next tap / scan result</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {CONDITIONS.map(([k, l]) => (
              <button
                key={k}
                type="button"
                aria-pressed={tapCondition === k}
                onClick={() => setTapCondition(k)}
                className={`min-h-10 rounded-full border px-3 text-[13px] ${tapCondition === k ? 'border-white bg-white font-semibold text-neutral-900' : 'border-neutral-500 text-neutral-100'}`}
              >
                {l}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[12px] text-neutral-300">Failures happen once, then reset to “Works normally”.</p>
        </section>
      )}

      <section className="space-y-2">
        <div className="text-[12px] text-neutral-300 uppercase">Two-person test</div>
        <button type="button" className={`${btn} !border-white !bg-white !font-semibold !text-neutral-900`} onClick={switchTestUser}>
          Switch Test User · User {testUser} → User {testUser === 'A' ? 'B' : 'A'}
        </button>
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" checked={flowerSendError} onChange={(e) => setFlowerSendError(e.target.checked)} className="h-5 w-5 accent-white" />
          Next flower send shows an error
        </label>
      </section>

      <section className="space-y-2">
        <div className="text-[12px] text-neutral-300 uppercase">Other simulations</div>
        <button
          type="button"
          className={btn}
          disabled={!sender || surface === 'friend'}
          onClick={() => sender && receiveGesture({ fromId: sender.id, kind: 'flower', flower: 'Daisy', text: 'Thinking of you today. Hope the rest of the day is gentle.' })}
        >
          Send virtual flower from {sender ? sender.name.split(' ')[0] : '—'}
        </button>
        <button type="button" className={btn} disabled={surface === 'friend' || surface === 'selector'} onClick={() => setNotifOpen(true)}>
          Show restock reminder notification
        </button>
        <button type="button" className={btn} disabled={!waiting || surface === 'friend'} onClick={() => waiting && openFriend(waiting.id)}>
          {waitingTo ? `Open ${waitingTo.name.split(' ')[0]}’s phone (reply to request)` : 'Open friend’s phone (no waiting request)'}
        </button>
        <button
          type="button"
          className={btn}
          disabled={!pending.length}
          onClick={() => {
            set((c) => ({ ...c, members: c.members.map((m) => (m.status === 'pending' ? { ...m, status: 'active' } : m)) }))
            toast(`${pending.map((m) => m.name.split(' ')[0]).join(', ')} joined your circle`)
          }}
        >
          Accept pending invites{pending.length ? ` (${pending.length})` : ''}
        </button>
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" checked={autoReply} onChange={(e) => setAutoReply(e.target.checked)} className="h-5 w-5 accent-white" />
          Auto-reply to requests after ~12s
        </label>
      </section>

      <details className="text-[12px] text-neutral-300">
        <summary className="min-h-9 cursor-pointer">Session log ({events.length})</summary>
        <ol className="mt-2 space-y-0.5 font-mono">
          {events.slice(-15).map((e, i) => (
            <li key={i}>{e}</li>
          ))}
        </ol>
      </details>

      <button type="button" onClick={() => go('selector')} className="mt-auto min-h-12 rounded-xl bg-white font-semibold text-neutral-900">
        ← Back to test entry
      </button>
    </aside>
  )
}

export function MobileFacilitatorBar() {
  const { surface } = useStore()
  const [open, setOpen] = useState(false)
  return (
    <>
      <div className="flex h-11 shrink-0 items-center justify-between gap-3 bg-neutral-800 px-4 font-mono text-[12px] text-neutral-100 sm:hidden">
        <span>{SURFACE_LABEL[surface] ?? ''}</span>
        <button type="button" onClick={() => setOpen(true)} className="min-h-10 underline underline-offset-4">
          Facilitator
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 z-[60] sm:hidden">
          <FacilitatorPanel onClose={() => setOpen(false)} />
        </div>
      )}
    </>
  )
}
