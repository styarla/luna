import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { buddyHash, parseDeepLink, type PouchMethod } from './links'
import { AUTO_REPLIES, NEW_USER, PROFILE_AVATARS, RETURNING_USER, uid, type Data, type Gesture, type ProfileAvatarId } from './data'

/** Usability-test tooling (entry selector + facilitator panel) only appears at ?facilitator */
export const FACILITATOR_MODE = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('facilitator')

/** Set when the page was opened from the pouch's NFC / QR link (see links.ts). */
const INITIAL_LINK = typeof window !== 'undefined' ? parseDeepLink(window.location.hash) : null
const clearHash = () => window.history.replaceState(null, '', window.location.pathname + window.location.search)

const AVATAR_STORAGE_KEY = 'luna:selectedProfileAvatarId'
const readStoredAvatar = (): ProfileAvatarId => {
  try {
    const saved = window.localStorage.getItem(AVATAR_STORAGE_KEY)
    if (saved && PROFILE_AVATARS.some((a) => a.id === saved)) return saved as ProfileAvatarId
  } catch {
    // ignore storage errors
  }
  return 'bloom'
}

export type Surface = 'selector' | 'onboarding' | 'tap' | 'signin' | 'app' | 'keychain' | 'friend'
export type Tab = 'home' | 'kit' | 'circle' | 'profile'
export type Route = { name: string; params?: Record<string, string> }
export type Scenario = 'returning' | 'new'
export type TapCondition = 'success' | 'nfcFail' | 'qrFail' | 'unpaired' | 'signedOut'

type Ctx = {
  d: Data
  set: (fn: (d: Data) => Data) => void
  selectedProfileAvatarId: ProfileAvatarId
  setSelectedProfileAvatarId: (id: ProfileAvatarId) => void
  scenario: Scenario
  loadScenario: (s: Scenario) => void
  surface: Surface
  go: (s: Surface) => void
  onboardingDest: 'app' | 'tap'
  /** How the pouch was opened when onboarding started from a tap or scan (null otherwise). */
  onboardingVia: PouchMethod | null
  startOnboarding: (dest: 'app' | 'tap', via?: PouchMethod) => void
  afterSignIn: 'app' | 'keychain'
  requireSignIn: (dest: 'app' | 'keychain') => void
  tab: Tab
  setTab: (t: Tab) => void
  stack: Route[]
  push: (name: string, params?: Record<string, string>) => void
  pop: () => void
  replace: (name: string, params?: Record<string, string>) => void
  resetStack: () => void
  toast: (msg: string) => void
  toastMsg: string | null
  /** Fallback: a fictional reply arrives later if the friend's view isn't used. */
  scheduleAutoReply: (requestId: string) => void
  receiveGesture: (g: Omit<Gesture, 'id' | 'when' | 'read' | 'ack' | 'fromName' | 'gardenSaved'>) => void
  friendRequestId: string | null
  openFriend: (requestId: string) => void
  closeFriend: () => void
  /** Facilitator-only session tooling (rendered outside the device). */
  events: string[]
  log: (e: string) => void
  tapCondition: TapCondition
  setTapCondition: (c: TapCondition) => void
  autoReply: boolean
  setAutoReply: (v: boolean) => void
  testId: string | null
  setTestId: (id: string | null) => void
  testUser: 'A' | 'B'
  switchTestUser: () => void
  flowerSendError: boolean
  setFlowerSendError: (v: boolean) => void
  /** Simulated restock notification (no real device notifications). */
  notifOpen: boolean
  setNotifOpen: (v: boolean) => void
  /** Jump to the My Kit tab from anywhere (including the buddy-chat route). */
  openKit: () => void
}

const C = createContext<Ctx | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [scenario, setScenario] = useState<Scenario>('returning')
  const [d, setD] = useState<Data>(INITIAL_LINK ? { ...RETURNING_USER, lastOpen: { method: INITIAL_LINK.method, when: 'Just now' } } : RETURNING_USER)
  const [selectedProfileAvatarId, setSelectedProfileAvatarIdState] = useState<ProfileAvatarId>(readStoredAvatar)
  const [surface, setSurface] = useState<Surface>(INITIAL_LINK ? 'keychain' : FACILITATOR_MODE ? 'selector' : 'app')
  const [onboardingDest, setDest] = useState<'app' | 'tap'>('app')
  const [onboardingVia, setOnboardingVia] = useState<PouchMethod | null>(null)
  const [afterSignIn, setAfterSignIn] = useState<'app' | 'keychain'>('app')
  const [tab, setTabState] = useState<Tab>('home')
  const [stack, setStack] = useState<Route[]>([])
  const [toastMsg, setToastMsg] = useState<string | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)
  const replyIdx = useRef(0)
  const dRef = useRef(d)
  dRef.current = d
  const [friendRequestId, setFriendRequestId] = useState<string | null>(null)
  const [events, setEvents] = useState<string[]>(INITIAL_LINK ? [`keychain:open:${INITIAL_LINK.method}`] : [])
  const [tapCondition, setTapCondition] = useState<TapCondition>('success')
  const [autoReply, setAutoReply] = useState(true)
  const autoReplyRef = useRef(autoReply)
  autoReplyRef.current = autoReply
  const [testId, setTestId] = useState<string | null>(null)
  const [testUser, setTestUser] = useState<'A' | 'B'>('A')
  const testUserRef = useRef(testUser)
  testUserRef.current = testUser
  const [flowerSendError, setFlowerSendError] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const log = useCallback((e: string) => setEvents((x) => [...x, e]), [])
  const handled = useRef(new Set<string>())
  const returnTo = useRef<{ surface: Surface; tab: Tab; stack: Route[] } | null>(null)

  const set = useCallback((fn: (d: Data) => Data) => setD(fn), [])
  const setSelectedProfileAvatarId = useCallback((id: ProfileAvatarId) => {
    setSelectedProfileAvatarIdState(id)
    try {
      window.localStorage.setItem(AVATAR_STORAGE_KEY, id)
    } catch {
      // ignore storage errors
    }
  }, [])
  const toast = useCallback((msg: string) => {
    setToastMsg(msg)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 2600)
  }, [])

  const go = useCallback((s: Surface) => {
    // Without ?facilitator there is no entry selector, so "back to entry" means the app.
    if (s === 'selector' && !FACILITATOR_MODE) s = 'app'
    setSurface(s)
    setStack([])
    if (s === 'app') setTabState('home')
  }, [])

  // Pouch link: the first load is handled by the initial state above; this covers the link
  // being opened while the prototype is already running in the tab.
  useEffect(() => {
    const onHash = () => {
      const link = parseDeepLink(window.location.hash)
      if (!link) return
      clearHash()
      const cur = dRef.current
      if (!cur.onboarded) {
        // A new user opening the pouch link: set up the app, and the pouch counts as linked.
        setDest('tap')
        setOnboardingVia(link.method)
        return go('onboarding')
      }
      if (!cur.paired) return go('tap')
      log(`keychain:open:${link.method}`)
      setD((c) => ({ ...c, lastOpen: { method: link.method, when: 'Just now' } }))
      if (!cur.signedIn) {
        setAfterSignIn('keychain')
        return go('signin')
      }
      go('keychain')
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [go, log])

  // Keep the address bar in step with the screen. The buddy chat keeps its pouch link, so refreshing
  // the page stays on the chat. Every other screen drops it, so a refresh doesn't jump back into the chat.
  useEffect(() => {
    const hash = window.location.hash
    if (surface === 'keychain') {
      const want = buddyHash(d.lastOpen?.method)
      if (hash !== want) window.history.replaceState(null, '', window.location.pathname + window.location.search + want)
    } else if (parseDeepLink(hash)) {
      clearHash()
    }
  })

  const value: Ctx = {
    d,
    set,
    selectedProfileAvatarId,
    setSelectedProfileAvatarId,
    scenario,
    loadScenario: (s) => {
      setScenario(s)
      setD(s === 'new' ? NEW_USER : RETURNING_USER)
      setEvents([])
      setTapCondition('success')
      setTestUser('A')
      setFlowerSendError(false)
      setNotifOpen(false)
      handled.current = new Set()
    },
    surface,
    go,
    onboardingDest,
    onboardingVia,
    startOnboarding: (dest, via) => {
      setDest(dest)
      setOnboardingVia(via ?? null)
      go('onboarding')
    },
    afterSignIn,
    requireSignIn: (dest) => {
      setAfterSignIn(dest)
      go('signin')
    },
    tab,
    setTab: (t) => {
      setTabState(t)
      setStack([])
    },
    stack,
    push: (name, params) => setStack((s) => [...s, { name, params }]),
    pop: () => setStack((s) => s.slice(0, -1)),
    replace: (name, params) => setStack((s) => [...s.slice(0, -1), { name, params }]),
    resetStack: () => setStack([]),
    toast,
    toastMsg,
    receiveGesture: (g) => {
      if (dRef.current.members.some((x) => x.id === g.fromId)) log(`gesture:${g.kind}`)
      setD((cur) => {
        const m = cur.members.find((x) => x.id === g.fromId)
        if (!m) return cur
        const full: Gesture = { ...g, id: uid(), fromName: m.name, when: 'Just now', read: false, ack: null, gardenSaved: false }
        const alert = testUserRef.current === 'A' && cur.notifications.encouragement && !cur.circleSettings.quiet && !m.muted
        if (alert) {
          const first = m.name.split(' ')[0]
          const what = g.kind === 'flower' ? 'sent you flowers!' : g.kind === 'note' ? 'wrote you a note' : 'sent you a comforting message'
          window.setTimeout(() => toast(cur.circleSettings.previews ? `${first} ${what}` : 'New support from your circle'), 0)
        }
        return {
          ...cur,
          gestures: [full, ...cur.gestures],
          requests: cur.requests.map((r) => (r.id === g.requestId ? { ...r, status: 'responded' } : r)),
        }
      })
    },
    scheduleAutoReply: (requestId) => {
      window.setTimeout(() => {
        const cur = dRef.current
        const req = cur.requests.find((r) => r.id === requestId)
        const m = req && cur.members.find((x) => x.id === req.toId)
        if (!autoReplyRef.current || !req || req.status !== 'sent' || !m || !m.canMessage || handled.current.has(requestId)) return
        const r = AUTO_REPLIES[replyIdx.current++ % AUTO_REPLIES.length]
        value.receiveGesture({ fromId: m.id, requestId, kind: r.kind, text: r.text, flower: r.flower })
      }, 12000)
    },
    friendRequestId,
    events,
    log,
    tapCondition,
    setTapCondition,
    autoReply,
    setAutoReply,
    testId,
    setTestId,
    testUser,
    flowerSendError,
    setFlowerSendError,
    notifOpen,
    setNotifOpen,
    openKit: () => {
      setSurface('app')
      setStack([])
      setTabState('kit')
    },
    openFriend: (requestId) => {
      handled.current.add(requestId)
      returnTo.current = { surface, tab, stack }
      setFriendRequestId(requestId)
      setTestUser('B')
      setSurface('friend')
    },
    closeFriend: () => {
      const r = returnTo.current
      setFriendRequestId(null)
      setTestUser('A')
      if (r) {
        setSurface(r.surface)
        setTabState(r.tab)
        // Drop finished request forms so the user returns to My Circle, not a blank form.
        setStack(r.stack.filter((x) => x.name !== 'request'))
      } else go('app')
    },
    switchTestUser: () => {
      if (testUserRef.current === 'A') {
        returnTo.current = { surface, tab, stack }
        const latest = dRef.current.requests.find((r) => r.status === 'sent') ?? dRef.current.requests[0] ?? null
        setFriendRequestId(latest?.id ?? null)
        setTestUser('B')
        setSurface('friend')
        return
      }
      const r = returnTo.current
      setTestUser('A')
      setFriendRequestId(null)
      if (r) {
        setSurface(r.surface === 'friend' ? 'app' : r.surface)
        setTabState(r.surface === 'friend' ? 'circle' : r.tab)
        setStack(r.stack.filter((x) => x.name !== 'request'))
      } else {
        setSurface('app')
        setTabState('circle')
        setStack([])
      }
      const flower = dRef.current.gestures.find((g) => g.kind === 'flower' && !g.read)
      if (flower) window.setTimeout(() => toast(`${flower.fromName.split(' ')[0]} sent you flowers!`), 0)
    },
  }
  return <C.Provider value={value}>{children}</C.Provider>
}

export function useStore() {
  const c = useContext(C)
  if (!c) throw new Error('useStore outside provider')
  return c
}
