import { useRef, useState } from 'react'
import { buddyLink, isLocalAddress, type PouchMethod } from './links'
import { useStore } from './store'

const card =
  'flex min-h-12 w-full flex-col items-start justify-center rounded-2xl border border-neutral-300 bg-white px-4 py-2.5 text-left hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-40'

function FlowButton({ title, desc, onClick, disabled }: { title: string; desc: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" className={card} onClick={onClick} disabled={disabled}>
      <span className="text-[14px] font-semibold text-neutral-900">{title}</span>
      <span className="text-[13px] leading-snug text-neutral-600">{desc}</span>
    </button>
  )
}

/** A link the person can copy and write to an NFC tag (or encode in a QR code). */
function LinkRow({ label, method }: { label: string; method: PouchMethod }) {
  const url = buddyLink(method)
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual'>('idle')
  const field = useRef<HTMLInputElement>(null)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setStatus('copied')
    } catch {
      // Clipboard can be blocked (e.g. insecure origin): select the link so it can be copied by hand.
      field.current?.focus()
      field.current?.select()
      setStatus('manual')
    }
    window.setTimeout(() => setStatus('idle'), 2500)
  }
  return (
    <div className="space-y-1.5">
      <div className="text-[13px] font-semibold text-neutral-900">{label}</div>
      <input
        ref={field}
        readOnly
        value={url}
        aria-label={label}
        onFocus={(e) => e.currentTarget.select()}
        className="min-h-11 w-full rounded-xl border border-neutral-300 bg-neutral-50 px-3 font-mono text-[12px] text-neutral-800"
      />
      <div className="flex gap-2">
        <button type="button" onClick={copy} className="min-h-11 flex-1 rounded-xl bg-neutral-900 px-3 text-[13px] font-semibold text-white" aria-live="polite">
          {status === 'copied' ? 'Copied ✓' : status === 'manual' ? 'Press Ctrl/⌘ + C' : 'Copy link'}
        </button>
        <a href={url} target="_blank" rel="noopener noreferrer" className="flex min-h-11 flex-1 items-center justify-center rounded-xl border border-neutral-400 px-3 text-[13px] font-semibold text-neutral-900">
          Try it ↗
        </a>
      </div>
    </div>
  )
}

/** Public "Explore the demo" controls. Always rendered outside the simulated device. */
export function DemoPanel({ onClose }: { onClose?: () => void }) {
  const { d, surface, go, loadScenario, startOnboarding, closeFriend, receiveGesture, setNotifOpen, openFriend } = useStore()
  const inFriend = surface === 'friend'
  const sender = d.members.find((m) => m.status === 'active' && m.canMessage)
  const waiting = d.requests.find((r) => r.status === 'sent' && d.members.some((m) => m.id === r.toId))
  const waitingTo = waiting && d.members.find((m) => m.id === waiting.toId)

  // Run an action, then close the panel on mobile so the result is visible.
  const run = (fn: () => void) => () => {
    fn()
    onClose?.()
  }
  // A new user has no pouch yet, so the pouch flows use the returning user's sample data.
  const asReturning = () => {
    if (!d.onboarded) loadScenario('returning')
  }

  return (
    <aside aria-label="Explore the demo" className="flex h-full flex-col gap-6 overflow-y-auto bg-white p-5 text-[14px] text-neutral-800">
      <header className="flex items-start justify-between gap-3">
        <div>
          <div className="font-mono text-[12px] tracking-widest text-neutral-500 uppercase">Interactive prototype</div>
          <h1 className="mt-1 text-[20px] leading-tight font-bold text-neutral-900">Explore Luna</h1>
          <p className="mt-1 text-[13px] leading-snug text-neutral-600">A design prototype with sample data. Everything runs in your browser — there are no accounts and no real information.</p>
        </div>
        {onClose && (
          <button type="button" onClick={onClose} className="min-h-10 shrink-0 rounded-lg px-3 font-semibold underline">
            Close
          </button>
        )}
      </header>

      {inFriend && (
        <button type="button" onClick={run(closeFriend)} className="min-h-12 rounded-2xl bg-neutral-900 px-4 font-semibold text-white">
          ← Back to your phone
        </button>
      )}

      <section className="space-y-2">
        <h2 className="text-[12px] font-semibold tracking-wide text-neutral-500 uppercase">Try a flow</h2>
        <FlowButton
          title="Open the app"
          desc="Home as Alex, a returning user with a care kit and a circle."
          disabled={inFriend}
          onClick={run(() => {
            asReturning()
            go('app')
          })}
        />
        <FlowButton
          title="Tap your pouch"
          desc="Simulate an NFC tap or QR scan that opens your private buddy chat."
          disabled={inFriend}
          onClick={run(() => {
            asReturning()
            go('tap')
          })}
        />
        <FlowButton
          title="Start from scratch"
          desc="Go through onboarding as a brand-new user."
          disabled={inFriend}
          onClick={run(() => {
            loadScenario('new')
            startOnboarding('app')
          })}
        />
      </section>

      <section className="space-y-2">
        <h2 className="text-[12px] font-semibold tracking-wide text-neutral-500 uppercase">Make something happen</h2>
        <FlowButton
          title={`Get a flower from ${sender ? sender.name.split(' ')[0] : '—'}`}
          desc="A friend in your circle sends support. Find it in My Circle."
          disabled={!sender || inFriend}
          onClick={run(() => sender && receiveGesture({ fromId: sender.id, kind: 'flower', flower: 'Daisy', text: 'Thinking of you today. Hope the rest of the day is gentle.' }))}
        />
        <FlowButton title="Show a restock reminder" desc="The notification Luna sends when an item runs low." disabled={inFriend} onClick={run(() => setNotifOpen(true))} />
        <FlowButton
          title={waitingTo ? `See ${waitingTo.name.split(' ')[0]}’s phone` : 'See a friend’s view'}
          desc={waitingTo ? 'Open the friend’s side and reply to your request.' : 'First send a support request from My Circle, then come back here.'}
          disabled={!waiting || inFriend}
          onClick={run(() => waiting && openFriend(waiting.id))}
        />
      </section>

      <section className="space-y-4 rounded-2xl bg-neutral-100 p-4">
        <div>
          <h2 className="text-[12px] font-semibold tracking-wide text-neutral-500 uppercase">Your pouch links</h2>
          <p className="mt-1 text-[13px] leading-snug text-neutral-700">Write the NFC link to a tag and tapping it opens the private buddy chat directly, just like the pouch tap above.</p>
        </div>
        <LinkRow label="NFC tag link" method="NFC" />
        <LinkRow label="QR code link" method="QR" />
        <p className="text-[12px] leading-snug text-neutral-600">
          In an NFC writer app (for example NFC Tools), add a <strong>URL / link</strong> record with the link above, then write it to the tag.
        </p>
        {isLocalAddress() && (
          <p className="rounded-xl bg-amber-100 p-3 text-[12px] leading-snug text-amber-900">
            You’re on a local address, so these links only work on this computer. Open the published site and copy the link from there for your tag.
          </p>
        )}
      </section>

      <button
        type="button"
        onClick={run(() => {
          if (inFriend) closeFriend()
          loadScenario('returning')
          go('app')
        })}
        className="mt-auto min-h-12 rounded-2xl border border-neutral-400 font-semibold text-neutral-900"
      >
        Reset demo
      </button>
    </aside>
  )
}

export function MobileDemoBar() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <div className="flex h-11 shrink-0 items-center justify-between gap-3 border-b border-neutral-300 bg-white px-4 text-[13px] text-neutral-800 sm:hidden">
        <span className="font-semibold">Luna · prototype</span>
        <button type="button" onClick={() => setOpen(true)} className="min-h-10 font-semibold underline underline-offset-4">
          Explore the demo
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 z-[60] sm:hidden">
          <DemoPanel onClose={() => setOpen(false)} />
        </div>
      )}
    </>
  )
}
