import { useEffect, useState, type ReactNode } from 'react'
import { FACILITATOR_MODE, StoreProvider, useStore, type Route, type Tab } from './proto/store'
import Onboarding from './proto/Onboarding'
import { ReflectionView, SavedScreen, SignInScreen, TapScreen } from './proto/keychain'
import { BuddyChat } from './proto/chat'
import { KitEditScreen, KitScreen, ReminderSettings, ReminderSetup, RemindersScreen, RestockNotification } from './proto/kit'
import {
  BuddyScreen,
  ConsentScreen,
  EditAvatarScreen,
  EditBuddyScreen,
  EditPrefsScreen,
  EditProfileScreen,
  HelpScreen,
  HomeScreen,
  NotificationsScreen,
  PairScreen,
  ProfileScreen,
} from './proto/screens'
import { LunaMark, NavBar, Toast } from './proto/ui'
import { CircleScreen, CircleSettings, FriendView, GardenScreen, GestureScreen, InviteScreen, MemberScreen, RequestFlow } from './proto/circle'
import { FacilitatorPanel, MobileFacilitatorBar } from './proto/facilitator'
import { DemoPanel, MobileDemoBar } from './proto/demo'
import { TEST_SCENARIOS } from './proto/scenarios'
import { ComfortZone, ResourceScreen } from './proto/comfort'

export default function App() {
  return (
    <StoreProvider>
      <Root />
    </StoreProvider>
  )
}

function Root() {
  const { surface } = useStore()
  return surface === 'selector' ? <EntrySelector /> : <Device />
}

/* ---------- External usability-testing entry selector (not part of the app UI) ---------- */
function EntrySelector() {
  const { scenario, loadScenario, d, startOnboarding, go, requireSignIn, testId, setTestId, log } = useStore()
  const sc = TEST_SCENARIOS.find((s) => s.id === testId)
  const openApp = () => {
    log('entry:app')
    if (!d.onboarded) startOnboarding('app')
    else if (d.signedIn) go('app')
    else requireSignIn('app')
  }
  const tap = () => {
    log('entry:keychain')
    go('tap')
  }
  const pick = (id: string | null) => {
    setTestId(id)
    // Every numbered scenario starts from fresh returning-user data.
    loadScenario(id ? 'returning' : scenario)
  }
  return (
    <div className="min-h-[100dvh] bg-neutral-200 px-5 py-10 text-neutral-900">
      <div className="mx-auto max-w-md">
        <div className="font-mono text-[12px] tracking-widest text-neutral-600 uppercase">Usability test · Prototype entry</div>
        <h1 className="mt-2 text-[28px] leading-tight font-bold tracking-tight">Choose how the participant enters</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-neutral-700">Facilitators only — this screen is not part of the app.</p>

        <section className="mt-8 rounded-3xl border border-neutral-300 bg-white p-5">
          <h2 className="text-[13px] font-semibold text-neutral-600 uppercase">1 · Test scenario</h2>
          <div className="mt-3 space-y-2" role="radiogroup" aria-label="Test scenario">
            {[{ id: null as string | null, title: 'Free exploration', start: null as null | 'app' | 'keychain' }, ...TEST_SCENARIOS].map((x) => {
              const sel = testId === x.id
              return (
                <button
                  key={x.id ?? 'free'}
                  type="button"
                  role="radio"
                  aria-checked={sel}
                  onClick={() => pick(x.id)}
                  className={`flex min-h-14 w-full items-center gap-3 rounded-2xl border px-4 py-2 text-left ${sel ? 'border-neutral-900 bg-neutral-100 ring-1 ring-neutral-900' : 'border-neutral-300'}`}
                >
                  <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 ${sel ? 'border-neutral-900' : 'border-neutral-400'}`}>{sel && <span className="h-3 w-3 rounded-full bg-neutral-900" />}</span>
                  <span className="flex-1">
                    <span className="block text-[15px] font-semibold">{x.id ? `${x.id.slice(1)}. ${x.title}` : x.title}</span>
                    {x.start && <span className="block text-[13px] text-neutral-600">Start with: {x.start === 'app' ? 'Open App' : 'Simulate Pouch Tap or QR Scan'}</span>}
                  </span>
                </button>
              )
            })}
          </div>
          {sc && (
            <p className="mt-3 rounded-2xl border border-dashed border-neutral-400 p-3 text-[14px] leading-relaxed text-neutral-700">
              <span className="font-semibold">Read to participant:</span> “{sc.task}”
            </p>
          )}
        </section>

        <section className="mt-4 rounded-3xl border border-neutral-300 bg-white p-5">
          <h2 className="text-[13px] font-semibold text-neutral-600 uppercase">2 · Participant data</h2>
          <div className="mt-3 grid grid-cols-2 gap-1 rounded-2xl bg-neutral-100 p-1">
            {(
              [
                ['returning', 'Returning user'],
                ['new', 'New user'],
              ] as const
            ).map(([k, l]) => (
              <button key={k} type="button" aria-pressed={scenario === k} onClick={() => loadScenario(k)} className={`h-11 rounded-xl text-[15px] font-medium ${scenario === k ? 'bg-white shadow-sm' : 'text-neutral-600'}`}>
                {l}
              </button>
            ))}
          </div>
          <p className="mt-3 text-[13px] text-neutral-600">
            {scenario === 'new' ? 'Starts with onboarding. Empty kit, no circle, no history.' : 'Alex · buddy “Mochi” · pouch linked · 5 kit items, 3 reminders · Priya & Jordan in circle, Sam pending.'} Switching resets the session.
          </p>
        </section>

        <section className="mt-4 space-y-3">
          <h2 className="px-1 text-[13px] font-semibold text-neutral-600 uppercase">3 · Start</h2>
          <EntryButton title="Open App" desc="Route A · Opens the app directly to Home." onClick={openApp} primary={!sc || sc.start === 'app'} />
          <EntryButton title="Simulate Pouch Tap / QR Scan" desc="Route B · Shows the care pouch. Simulate an NFC tap or QR scan, which opens the buddy chat directly." onClick={tap} primary={sc?.start === 'keychain'} />
        </section>
      </div>
    </div>
  )
}

function EntryButton({ title, desc, onClick, primary }: { title: string; desc: string; onClick: () => void; primary?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-24 w-full items-center gap-4 rounded-3xl border p-5 text-left transition ${primary ? 'border-neutral-900 bg-neutral-900 text-white active:bg-neutral-700' : 'border-neutral-400 bg-white active:bg-neutral-100'}`}
    >
      <div className="flex-1">
        <div className="text-[19px] font-bold">{title}</div>
        <div className={`mt-1 text-[14px] ${primary ? 'text-neutral-200' : 'text-neutral-600'}`}>{desc}</div>
      </div>
      <span className="text-[22px]" aria-hidden>
        →
      </span>
    </button>
  )
}

/* ---------- Device frame + external facilitator panel ---------- */
function Device() {
  const { surface, toastMsg } = useStore()
  return (
    <div className="flex h-[100dvh] flex-col bg-neutral-200 sm:flex-row sm:items-center sm:justify-center sm:gap-8 sm:p-6">
      {FACILITATOR_MODE ? (
        <>
          <MobileFacilitatorBar />
          <div className="hidden h-[min(844px,calc(100dvh-3rem))] w-80 shrink-0 overflow-hidden rounded-3xl sm:block">
            <FacilitatorPanel />
          </div>
        </>
      ) : (
        <>
          <MobileDemoBar />
          <div className="hidden h-[min(844px,calc(100dvh-3rem))] w-80 shrink-0 overflow-hidden rounded-3xl sm:block">
            <DemoPanel />
          </div>
        </>
      )}
      <div
        data-device
        className="relative flex min-h-0 w-full flex-1 flex-col overflow-hidden bg-athena text-ink sm:h-[844px] sm:max-h-[calc(100dvh-3rem)] sm:w-[390px] sm:flex-none sm:rounded-[44px] sm:border-[10px] sm:border-ink sm:shadow-2xl"
      >
        <StatusBar />
        {surface === 'keychain' && (
          <div className="flex shrink-0 items-center justify-center gap-2 border-b border-fog bg-wash py-1.5 text-center text-[12px] font-semibold text-slate">
            <LunaMark size={14} />
            mobile web · example.app/buddy-chat
          </div>
        )}
        <div className="relative min-h-0 flex-1">
          <SurfaceView />
          <RestockNotification />
        </div>
        {surface === 'app' && <TabBar />}
        <div role="status" aria-live="polite" className={`pointer-events-none absolute inset-x-4 z-50 flex justify-center bottom-28`}>
          {toastMsg && <Toast message={toastMsg} />}
        </div>
        <Splash />
      </div>
    </div>
  )
}

/** Brief branded loading screen shown once when the prototype device first mounts. */
let splashShown = false
function Splash() {
  const [show, setShow] = useState(!splashShown)
  useEffect(() => {
    if (!show) return
    splashShown = true
    const t = window.setTimeout(() => setShow(false), 1100)
    return () => window.clearTimeout(t)
  }, [show])
  if (!show) return null
  return (
    <div className="absolute inset-0 z-[60] grid place-items-center bg-athena" role="status" aria-label="Loading Luna">
      <div className="luna-splash flex flex-col items-center gap-4">
        <LunaMark size={84} />
        <span className="font-serif text-[44px] leading-none">Luna</span>
      </div>
    </div>
  )
}

function StatusBar() {
  return (
    <div className="hidden h-11 shrink-0 items-center justify-between bg-athena px-7 text-[14px] font-bold sm:flex">
      <span>9:41</span>
      <span className="flex items-center gap-1.5">
        <span className="h-2.5 w-4 rounded-chip bg-ink" />
        <span className="h-2.5 w-4 rounded-chip bg-ink" />
        <span className="h-3 w-6 rounded-[4px] border-2 border-ink" />
      </span>
    </div>
  )
}

function SurfaceView() {
  const { surface, stack, tab } = useStore()
  if (surface === 'onboarding') return <Onboarding />
  if (surface === 'tap') return <TapScreen />
  if (surface === 'signin') return <SignInScreen />
  if (surface === 'friend') return <FriendView />
  const roots: Record<Tab, ReactNode> = { home: <HomeScreen />, kit: <KitScreen />, circle: <CircleScreen />, profile: <ProfileScreen /> }
  // Keep every screen in the stack mounted (only the top is visible) so Back returns
  // to the exact state the user left: answers, results, scroll position.
  return (
    <>
      <div key={surface === 'keychain' ? 'hub' : tab} className={stack.length ? 'hidden' : 'luna-page h-full'}>
        {surface === 'keychain' ? <BuddyChat /> : roots[tab]}
      </div>
      {stack.map((r, i) => (
        <div key={`${i}-${r.name}`} className={i === stack.length - 1 ? 'luna-page h-full' : 'hidden'}>
          <RouteView route={r} />
        </div>
      ))}
    </>
  )
}

function RouteView({ route }: { route: Route }) {
  const { pop } = useStore()
  const p = route.params
  switch (route.name) {
    case 'buddy':
      return <BuddyScreen />
    case 'kitEdit':
      return <KitEditScreen params={p} />
    case 'reminders':
      return <RemindersScreen />
    case 'reminderSetup':
      return <ReminderSetup params={p} />
    case 'reminderSettings':
      return <ReminderSettings />
    case 'comfortZone':
      return <ComfortZone />
    case 'resource':
      return <ResourceScreen params={p} />
    case 'circle':
      return <CircleScreen onBack={pop} />
    case 'ask':
    case 'request':
      return <RequestFlow params={p} />
    case 'circleSettings':
      return <CircleSettings />
    case 'gesture':
      return <GestureScreen params={p} />
    case 'garden':
      return <GardenScreen />
    case 'member':
      return <MemberScreen params={p} />
    case 'invite':
      return <InviteScreen />
    case 'editProfile':
      return <EditProfileScreen />
    case 'editAvatar':
      return <EditAvatarScreen />
    case 'editPrefs':
      return <EditPrefsScreen />
    case 'editBuddy':
      return <EditBuddyScreen />
    case 'pair':
      return <PairScreen />
    case 'consent':
      return <ConsentScreen />
    case 'notifications':
      return <NotificationsScreen />
    case 'help':
      return <HelpScreen />
    case 'saved':
      return <SavedScreen params={p} />
    case 'reflectionView':
      return <ReflectionView params={p} />
    default:
      return null
  }
}

function TabBar() {
  const { tab, setTab, stack } = useStore()
  const items = [
    { key: 'home', label: 'Home', icon: 'home' },
    { key: 'kit', label: 'My Kit', icon: 'kit' },
    { key: 'circle', label: 'My Circle', icon: 'circle' },
    { key: 'profile', label: 'Profile', icon: 'profile' },
  ] as const
  return <NavBar items={[...items]} active={tab} onSelect={(k) => setTab(k as Tab)} current={!stack.length} />
}
