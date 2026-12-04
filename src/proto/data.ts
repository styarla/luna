export const CATEGORIES = ['Warmth', 'Rest', 'Gentle movement', 'Relaxation & grounding', 'Food & drink', 'Emotional comfort'] as const
export type Category = (typeof CATEGORIES)[number]
export type Place = 'Home' | 'Class' | 'Work' | 'Commuting'
export type Effort = 'Very low' | 'Low' | 'Some'

export type Remedy = {
  id: string
  title: string
  category: Category
  minutes: number
  effort: Effort
  summary: string
  /** Non-medical: what some people find it soothing for. */
  goodFor: string
  steps: string[]
  places: Place[]
  discreet: boolean
  restful: boolean
  circleLink?: boolean
}

const ALL: Place[] = ['Home', 'Class', 'Work', 'Commuting']

export const REMEDIES: Remedy[] = [
  // Warmth
  { id: 'heat-pad', title: 'Warmth on your lower belly', category: 'Warmth', minutes: 20, effort: 'Low', places: ['Home', 'Work'], discreet: false, restful: true, summary: 'A wrapped hot water bottle or heat pad. Many people find steady warmth soothing.', goodFor: 'Cramping, lower back', steps: ['Fill a hot water bottle or warm a heat pad. Warm, not hot.', 'Wrap it in a thin towel.', 'Rest it on your lower belly or back.', 'Check your skin every few minutes.'] },
  { id: 'warm-shower', title: 'Warm shower or bath', category: 'Warmth', minutes: 15, effort: 'Some', places: ['Home'], discreet: false, restful: true, summary: 'Whole-body warmth and a few quiet minutes to yourself.', goodFor: 'Tension, achy muscles', steps: ['Set the water to a comfortable warm temperature.', 'Let the water run over your lower back.', 'Take slow breaths.'] },
  { id: 'warm-layer', title: 'Add a cosy layer', category: 'Warmth', minutes: 2, effort: 'Very low', places: ALL, discreet: true, restful: false, summary: 'Tie a jumper around your waist or pull on a scarf. Small, quiet warmth.', goodFor: 'Feeling chilly or tense', steps: ['Add a layer around your middle.', 'Sit somewhere out of a draught if you can.'] },
  // Rest
  { id: 'side-rest', title: 'Side-lying rest with a pillow', category: 'Rest', minutes: 15, effort: 'Very low', places: ['Home'], discreet: false, restful: true, summary: 'Curl up on your side with a pillow between your knees.', goodFor: 'Tiredness, cramping', steps: ['Lie on your side.', 'Place a pillow between your knees.', 'Bring your knees gently toward your chest.', 'Stay as long as feels good.'] },
  { id: 'rest-break', title: 'A proper lie-down', category: 'Rest', minutes: 20, effort: 'Very low', places: ['Home'], discreet: false, restful: true, summary: 'Permission to pause. Dim the lights, silence your phone.', goodFor: 'Tiredness, low energy', steps: ['Find a quiet spot.', 'Silence notifications.', 'Lie down and close your eyes for a while.'] },
  { id: 'seated-pause', title: 'Seated softening pause', category: 'Rest', minutes: 3, effort: 'Very low', places: ALL, discreet: true, restful: false, summary: 'Lean back, drop your shoulders and let your belly soften. Nobody will notice.', goodFor: 'Tension while sitting', steps: ['Sit back in your chair.', 'Drop your shoulders away from your ears.', 'Unclench your jaw and let your belly relax.', 'Stay for a few breaths.'] },
  // Gentle movement
  { id: 'childs-pose', title: "Child's pose", category: 'Gentle movement', minutes: 5, effort: 'Low', places: ['Home'], discreet: false, restful: true, summary: 'A slow, supported stretch for the lower back and hips.', goodFor: 'Lower back, hips', steps: ['Kneel on a soft surface.', 'Sit back toward your heels.', 'Reach your arms forward and rest your forehead down.', 'Breathe slowly for a minute or two.'] },
  { id: 'cat-cow', title: 'Cat–cow stretch', category: 'Gentle movement', minutes: 5, effort: 'Low', places: ['Home'], discreet: false, restful: false, summary: 'Gentle spine movement on hands and knees.', goodFor: 'Stiffness, lower back', steps: ['Start on hands and knees.', 'Breathe in and let your belly drop.', 'Breathe out and round your back.', 'Repeat slowly 8–10 times.'] },
  { id: 'walk', title: 'Slow, short walk', category: 'Gentle movement', minutes: 10, effort: 'Some', places: ['Home', 'Work', 'Commuting'], discreet: true, restful: false, summary: 'Light movement at your own pace. Stop whenever you like.', goodFor: 'Stiffness, restlessness', steps: ['Pick a short, easy route.', 'Walk at a relaxed pace.', 'Stop whenever you need to.'] },
  { id: 'seated-stretch', title: 'Seated side stretch', category: 'Gentle movement', minutes: 2, effort: 'Low', places: ALL, discreet: true, restful: false, summary: 'A small stretch you can do in your seat.', goodFor: 'Sitting for a long time', steps: ['Sit tall.', 'Reach one arm overhead and lean gently to the side.', 'Hold for 3 breaths, then switch sides.'] },
  // Relaxation & grounding
  { id: 'box-breath', title: 'Box breathing', category: 'Relaxation & grounding', minutes: 4, effort: 'Very low', places: ALL, discreet: true, restful: false, summary: 'Breathe in, hold, out, hold — four counts each.', goodFor: 'Feeling tense or overwhelmed', steps: ['Breathe in for 4 counts.', 'Hold for 4.', 'Breathe out for 4.', 'Hold for 4. Repeat 4 times.'] },
  { id: '478', title: '4-7-8 breathing', category: 'Relaxation & grounding', minutes: 3, effort: 'Very low', places: ['Home', 'Work', 'Commuting'], discreet: true, restful: false, summary: 'A longer out-breath to help you settle.', goodFor: 'Winding down', steps: ['Breathe in through your nose for 4.', 'Hold for 7.', 'Breathe out slowly for 8.', 'Repeat 3–4 times.'] },
  { id: '54321', title: '5-4-3-2-1 grounding', category: 'Relaxation & grounding', minutes: 3, effort: 'Very low', places: ALL, discreet: true, restful: false, summary: 'Notice 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste.', goodFor: 'Feeling distracted by discomfort', steps: ['Look around and name 5 things you can see.', 'Notice 4 things you can touch.', 'Listen for 3 sounds.', 'Notice 2 smells and 1 taste.'] },
  { id: 'body-scan', title: 'Short body scan (audio)', category: 'Relaxation & grounding', minutes: 8, effort: 'Very low', places: ['Home', 'Commuting'], discreet: true, restful: true, summary: 'A calm voice guides your attention slowly through your body. Headphones help.', goodFor: 'Relaxing, resting', steps: ['Put on headphones.', 'Press play on the placeholder audio.', 'Follow along — it’s fine if your mind wanders.'] },
  // Food & drink
  { id: 'ginger', title: 'Ginger tea', category: 'Food & drink', minutes: 10, effort: 'Low', places: ['Home', 'Work'], discreet: false, restful: false, summary: 'A warm drink to sip slowly. Some people enjoy it when their stomach feels unsettled.', goodFor: 'A warm moment', steps: ['Steep fresh ginger or a tea bag for 5 minutes.', 'Let it cool slightly.', 'Sip slowly.'] },
  { id: 'chamomile', title: 'Chamomile tea', category: 'Food & drink', minutes: 10, effort: 'Low', places: ['Home'], discreet: false, restful: true, summary: 'A caffeine-free option for the evening.', goodFor: 'Winding down', steps: ['Steep for 5 minutes.', 'Find a comfy spot.', 'Sip slowly.'] },
  { id: 'sip-water', title: 'Sip some water or a warm drink', category: 'Food & drink', minutes: 2, effort: 'Very low', places: ALL, discreet: true, restful: false, summary: 'A small, easy act of care you can do anywhere.', goodFor: 'A quick reset', steps: ['Grab your water bottle or a warm drink.', 'Take a few slow sips.'] },
  { id: 'snack', title: 'A small comforting snack', category: 'Food & drink', minutes: 5, effort: 'Very low', places: ALL, discreet: true, restful: false, summary: 'Something you enjoy. There’s no right or wrong food here.', goodFor: 'Low energy', steps: ['Pick something you like that’s easy to eat.', 'Take a few minutes to enjoy it.'] },
  // Emotional comfort
  { id: 'reach-out', title: 'Message someone you trust', category: 'Emotional comfort', minutes: 2, effort: 'Very low', places: ALL, discreet: true, restful: false, circleLink: true, summary: 'A short note to someone in your circle. Only if you want to.', goodFor: 'Feeling alone', steps: ['Open My Circle.', 'Pick a ready-made message or write your own.', 'Send it — or don’t. Both are okay.'] },
  { id: 'kind-words', title: 'Kind words to yourself', category: 'Emotional comfort', minutes: 2, effort: 'Very low', places: ALL, discreet: true, restful: false, summary: 'Try: “This is hard, and I’m doing my best.”', goodFor: 'Frustration, guilt', steps: ['Put a hand somewhere comforting, if you like.', 'Say a kind sentence to yourself, silently or out loud.', 'Repeat it a few times.'] },
  { id: 'playlist', title: 'Comfort playlist', category: 'Emotional comfort', minutes: 15, effort: 'Very low', places: ['Home', 'Commuting', 'Work'], discreet: true, restful: true, summary: 'Familiar songs that feel like a hug.', goodFor: 'Low mood, waiting it out', steps: ['Open a favourite playlist.', 'Use headphones if you like.', 'Combine with warmth or rest.'] },
  { id: 'episode', title: 'A familiar episode', category: 'Emotional comfort', minutes: 25, effort: 'Very low', places: ['Home'], discreet: false, restful: true, summary: 'Something you already know that asks nothing of you.', goodFor: 'Waiting it out', steps: ['Pick a show you already know.', 'Get cosy.', 'Let yourself switch off.'] },
]

export const effortLabel = (r: Remedy) => `~${r.minutes} min · ${r.effort} effort`

// Five-point discomfort scale. Plain-language labels only — no clinical meaning.
export const FEEL_SCALE = [
  { v: 1, label: 'Doing okay' },
  { v: 2, label: 'A little uncomfortable' },
  { v: 3, label: 'Uncomfortable' },
  { v: 4, label: 'Very uncomfortable' },
  { v: 5, label: 'Having a really hard time' },
]
export const feelLabel = (v: number | null) => FEEL_SCALE.find((f) => f.v === v)?.label ?? 'Skipped'
export const LOCATIONS = ['Home', 'Class', 'Work', 'Commuting', 'Somewhere else']
export const IMPACTS = ['Not much', 'It’s slowing me down', 'I need to rest', 'I can’t do much right now']
export const NEEDS = [
  { id: 'Physical comfort', desc: 'Warmth, rest, a gentle stretch' },
  { id: 'Something calming', desc: 'Breathing, a warm drink, distraction' },
  { id: 'Emotional support', desc: 'Kind words from someone you trust' },
  { id: 'I’m not sure', desc: 'That’s okay too' },
]
export const REFLECTION_PROMPTS = [
  { id: 'hardest', q: 'What was the hardest part of today?', options: ['The discomfort itself', 'Getting through class or work', 'Feeling tired', 'Feeling alone', 'Nothing in particular'] },
  { id: 'helped', q: 'Was there anything that helped you feel better?', options: ['Heat', 'Rest', 'A warm drink', 'Talking to someone', 'A distraction', 'Not really'] },
  { id: 'permission', q: 'What would you like to give yourself permission to do?', options: ['Rest without guilt', 'Say no to plans', 'Take things slowly', 'Ask for help'] },
  { id: 'need', q: 'Is there something you need from others?', options: ['Kind words', 'Someone to check in', 'Practical help', 'Some space', 'Nothing right now'] },
]
export const SUPPORT_STYLES = [
  { id: 'check', label: 'Check on me', desc: 'My circle can reach out when I ask.' },
  { id: 'words', label: 'Just kind words', desc: 'Messages only, no calls.' },
  { id: 'space', label: 'Give me space', desc: 'Only contact me if I reach out.' },
]
export const PRESET_ASKS = ['I’m having a difficult period day.', 'Could you check in on me?', 'I could use some encouragement.', 'I would appreciate some company.']
export const FRIEND_COMFORTS = ['Sending you a big warm hug.', 'Rest up — I’m here if you need anything.', 'You’ve got this. Want me to bring anything over?', 'Thinking of you today.']
export const FLOWERS = [
  { id: 'Daisy', meaning: 'Sending you a little sunshine.' },
  { id: 'Tulip', meaning: 'Thinking of you.' },
  { id: 'Lavender', meaning: 'Wishing you a peaceful moment.' },
  { id: 'Sunflower', meaning: 'A little brightness for your day.' },
  { id: 'Rose', meaning: 'Sending you love.' },
  { id: 'Mixed Bouquet', meaning: 'A little bunch of comfort.' },
] as const
export type FlowerName = (typeof FLOWERS)[number]['id']
export const AUTO_REPLIES: { kind: GestureKind; text: string; flower?: string }[] = [
  { kind: 'flower', text: 'For you. Hope today gets easier.', flower: 'Tulip' },
  { kind: 'comfort', text: 'Sending you a big warm hug.' },
  { kind: 'note', text: 'Free after 6 — want me to come over with snacks?' },
]

export type Checkin = { id: string; when: string; feeling: number | null; location: string | null; need: string | null; impact?: string | null; note?: string }

// ---- Period care kit & restock reminders (user-maintained; the pouch cannot sense its contents) ----
export type KitStatus = 'available' | 'low' | 'needs'
export const KIT_CATEGORIES = ['Protection', 'Comfort', 'Clothing', 'Hygiene', 'Other'] as const
export type KitCategory = (typeof KIT_CATEGORIES)[number]
export type KitItem = { id: string; name: string; qty: number; status: KitStatus; category?: KitCategory; restockedOn?: string }
export type Freq = 'weekly' | 'biweekly' | 'monthly' | 'custom'
export type Reminder = { id: string; itemId: string; freq: Freq; customDays: number; date: string; time: string; enabled: boolean }
export const KIT_STATUS: { id: KitStatus; label: string; short: string }[] = [
  { id: 'available', label: 'Available', short: 'Available' },
  { id: 'low', label: 'Running Low', short: 'Running low' },
  { id: 'needs', label: 'Needs Restocking', short: 'Needs restock' },
]
export const statusLabel = (s: KitStatus) => KIT_STATUS.find((x) => x.id === s)?.label ?? s
export const FREQS: { id: Freq; label: string }[] = [
  { id: 'weekly', label: 'Weekly' },
  { id: 'biweekly', label: 'Every two weeks' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'custom', label: 'Custom' },
]
export const SUGGESTED_ITEMS = ['Pads', 'Tampons', 'Liners', 'Heat patches', 'Spare underwear', 'Wet wipes', 'Pain relief (as you prefer)']
export const SUGGESTED_CATEGORY: Record<string, KitCategory> = { Pads: 'Protection', Tampons: 'Protection', Liners: 'Protection', 'Heat patches': 'Comfort', 'Spare underwear': 'Clothing', 'Wet wipes': 'Hygiene', 'Pain relief (as you prefer)': 'Comfort' }

/** The prototype’s fictional “today”: Tuesday 14 May 2024. */
export const TODAY = '2024-05-14'
const parse = (iso: string) => new Date(`${iso}T12:00:00`)
export const addDays = (iso: string, n: number) => {
  const dt = parse(iso)
  dt.setDate(dt.getDate() + n)
  const p = (x: number) => String(x).padStart(2, '0')
  return `${dt.getFullYear()}-${p(dt.getMonth() + 1)}-${p(dt.getDate())}`
}
export const fmtDate = (iso: string) => parse(iso).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
export const fmtTime = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}
export const dayDiff = (iso: string) => Math.round((parse(iso).getTime() - parse(TODAY).getTime()) / 86400000)
export const whenLabel = (iso: string) => {
  const n = dayDiff(iso)
  const rel = n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n < 0 ? `${-n} ${n === -1 ? 'day' : 'days'} ago` : `In ${n} days`
  return `${fmtDate(iso)} · ${rel}`
}
export const freqDays = (r: Pick<Reminder, 'freq' | 'customDays'>) => ({ weekly: 7, biweekly: 14, monthly: 30, custom: Math.max(1, r.customDays) })[r.freq]
export const freqLabel = (r: Pick<Reminder, 'freq' | 'customDays'>) => (r.freq === 'custom' ? `Every ${r.customDays} days` : (FREQS.find((f) => f.id === r.freq)?.label ?? ''))
/** After restocking, the next reminder is one full interval from today. */
export const nextAfterRestock = (r: Reminder) => addDays(TODAY, freqDays(r))
export type ReflectionAnswer = { promptId: string; choices: string[]; text: string }
export type Reflection = { id: string; when: string; answers: ReflectionAnswer[]; afterCheckin?: boolean }
export type Member = { id: string; name: string; relation: string; status: 'active' | 'pending'; canMessage: boolean; muted: boolean; via: string }
export type SupportRequest = { id: string; toId: string; text: string; when: string; status: 'sent' | 'responded' }
export type GestureKind = 'flower' | 'note' | 'comfort'
export type Gesture = {
  id: string
  fromId: string
  fromName: string
  kind: GestureKind
  text: string
  flower?: string
  when: string
  requestId?: string
  read: boolean
  ack: null | 'thanks' | 'heart'
  gardenSaved: boolean
}

export const PROFILE_AVATARS = [
  { id: 'bloom', label: 'Bloom', file: 'avatars/bloom.png', alt: 'Bloom: warm orange star-shaped character with big eyes and rosy cheeks' },
  { id: 'spark', label: 'Spark', file: 'avatars/spark.png', alt: 'Spark: purple spiky star character with warm orange cheeks and a smile' },
  { id: 'puff', label: 'Puff', file: 'avatars/puff.png', alt: 'Puff: teal wavy cloud character with purple cheeks and a friendly smile' },
  { id: 'dot', label: 'Dot', file: 'avatars/dot.png', alt: 'Dot: burgundy round character with calm half-lidded eyes and a gentle smile' },
  { id: 'petal', label: 'Petal', file: 'avatars/petal.png', alt: 'Petal: warm orange six-petal flower character with teal cheeks and a smile' },
  { id: 'cloud', label: 'Cloud', file: 'avatars/cloud.png', alt: 'Cloud: purple scalloped cloud character with big eyes and warm orange cheeks' },
  { id: 'wisp', label: 'Wisp', file: 'avatars/wisp.png', alt: 'Wisp: teal four-lobed wisp character giving a cheerful wink' },
  { id: 'spike', label: 'Spike', file: 'avatars/spike.png', alt: 'Spike: burgundy spiky burst character with bright eyes and a smile' },
  { id: 'mochi', label: 'Mochi', file: 'avatars/mochi.png', alt: 'Mochi: cream ghost-shaped character with a purple outline and a soft smile' },
  { id: 'nova', label: 'Nova', file: 'avatars/nova.png', alt: 'Nova: purple five-pointed star character with teal cheeks and a smile' },
] as const

export type ProfileAvatarId = (typeof PROFILE_AVATARS)[number]['id']

export type Data = {
  onboarded: boolean
  profile: { name: string; pronouns: string; age: string }
  prefs: { comfort: Category[]; support: string; nudges: boolean }
  buddyName: string
  paired: null | 'NFC' | 'QR'
  pairedOn: string
  lastOpen: null | { method: 'NFC' | 'QR'; when: string }
  signedIn: boolean
  email: string
  consent: { accepted: boolean; store: boolean; shareCircle: boolean; research: boolean }
  notifications: { encouragement: boolean; reminders: boolean; tips: boolean }
  checkins: Checkin[]
  reflections: Reflection[]
  favorites: string[]
  later: string[]
  helpful: Record<string, 'yes' | 'no'>
  members: Member[]
  requests: SupportRequest[]
  gestures: Gesture[]
  circleSettings: { previews: boolean; quiet: boolean }
  kit: KitItem[]
  reminders: Reminder[]
  /** Global pause for every restock reminder (individual settings are kept). */
  remindersPaused: boolean
}

export const NEW_USER: Data = {
  onboarded: false,
  profile: { name: '', pronouns: '', age: '' },
  prefs: { comfort: [], support: 'words', nudges: false },
  buddyName: 'Buddy',
  paired: null,
  pairedOn: '',
  lastOpen: null,
  signedIn: false,
  email: '',
  consent: { accepted: false, store: true, shareCircle: false, research: false },
  notifications: { encouragement: true, reminders: false, tips: false },
  checkins: [],
  reflections: [],
  favorites: [],
  later: [],
  helpful: {},
  members: [],
  requests: [],
  gestures: [],
  circleSettings: { previews: true, quiet: false },
  kit: [],
  reminders: [],
  remindersPaused: false,
}

export const RETURNING_USER: Data = {
  onboarded: true,
  profile: { name: 'Alex', pronouns: 'she/her', age: '18–24' },
  prefs: { comfort: ['Warmth', 'Food & drink', 'Rest'], support: 'check', nudges: true },
  buddyName: 'Mochi',
  paired: 'NFC',
  pairedOn: '2 May',
  lastOpen: { method: 'NFC', when: 'Yesterday, 9:08 PM' },
  signedIn: true,
  email: 'alex@example.com',
  consent: { accepted: true, store: true, shareCircle: true, research: false },
  notifications: { encouragement: true, reminders: true, tips: false },
  checkins: [
    { id: 'c1', when: 'Yesterday, 9:10 PM', feeling: 4, location: 'Home', need: 'Physical comfort' },
    { id: 'c0', when: '12 Apr, 11:40 AM', feeling: 3, location: 'Class', need: null },
  ],
  reflections: [
    {
      id: 'r1',
      when: 'Yesterday, 10:30 PM',
      afterCheckin: true,
      answers: [
        { promptId: 'hardest', choices: ['Getting through class or work'], text: 'Sitting through a two-hour lecture.' },
        { promptId: 'helped', choices: ['Heat', 'A warm drink'], text: '' },
        { promptId: 'permission', choices: ['Rest without guilt'], text: 'Skipping the gym tomorrow is fine.' },
      ],
    },
    { id: 'r0', when: '12 Apr, 8:15 PM', answers: [{ promptId: 'need', choices: ['Someone to check in'], text: 'Maybe text Priya next time.' }] },
  ],
  favorites: ['ginger', 'heat-pad'],
  later: ['54321'],
  helpful: { 'heat-pad': 'yes' },
  members: [
    { id: 'm1', name: 'Priya Shah', relation: 'Sister', status: 'active', canMessage: true, muted: false, via: 'Text message' },
    { id: 'm2', name: 'Jordan Lee', relation: 'Best friend', status: 'active', canMessage: true, muted: false, via: 'Copy link' },
    { id: 'm3', name: 'Sam Rivera', relation: 'Partner', status: 'pending', canMessage: true, muted: false, via: 'Email' },
  ],
  requests: [{ id: 'q1', toId: 'm1', text: 'Could you check in on me?', when: 'Yesterday, 9:15 PM', status: 'responded' }],
  gestures: [
    { id: 'g2', fromId: 'm2', fromName: 'Jordan Lee', kind: 'flower', flower: 'Sunflower', text: 'Saw this and thought of you. Hope today’s gentler.', when: '2h ago', read: true, ack: 'heart', gardenSaved: true },
    { id: 'g1', fromId: 'm1', fromName: 'Priya Shah', kind: 'note', text: 'You’ve got this. Call me if you want to chat — I’m up late.', when: 'Yesterday, 9:40 PM', requestId: 'q1', read: true, ack: 'thanks', gardenSaved: false },
  ],
  circleSettings: { previews: true, quiet: false },
  kit: [
    { id: 'k1', category: 'Protection', name: 'Pads', qty: 4, status: 'available' },
    { id: 'k2', category: 'Protection', name: 'Tampons', qty: 3, status: 'low' },
    { id: 'k3', category: 'Protection', name: 'Liners', qty: 2, status: 'available' },
    { id: 'k4', category: 'Comfort', name: 'Heat patches', qty: 2, status: 'needs' },
    { id: 'k5', category: 'Clothing', name: 'Spare underwear', qty: 1, status: 'available' },
  ],
  reminders: [
    { id: 'rm1', itemId: 'k4', freq: 'monthly', customDays: 14, date: '2024-05-15', time: '18:00', enabled: true },
    { id: 'rm2', itemId: 'k2', freq: 'biweekly', customDays: 14, date: '2024-05-19', time: '09:00', enabled: true },
    { id: 'rm3', itemId: 'k1', freq: 'monthly', customDays: 14, date: '2024-06-02', time: '08:00', enabled: false },
  ],
  remindersPaused: false,
}

export const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || '?'

export const uid = () => Math.random().toString(36).slice(2, 9)

/* ---- Comfort Zone (P2) fictional resources ---- */
export type Resource = { id: string; title: string; category: string; source: string; kind: 'Video' | 'Article'; trusted: boolean; blurb: string; steps?: string[] }

const fromRemedy = (id: string, kind: 'Video' | 'Article', source: string): Resource => {
  const r = REMEDIES.find((x) => x.id === id)!
  return { id: `t-${id}`, title: r.title, category: r.category, source, kind, trusted: true, blurb: r.summary, steps: r.steps }
}

export const RESOURCES: Resource[] = [
  fromRemedy('childs-pose', 'Video', 'In-app guide (placeholder)'),
  fromRemedy('box-breath', 'Video', 'In-app guide (placeholder)'),
  fromRemedy('cat-cow', 'Video', 'In-app guide (placeholder)'),
  fromRemedy('heat-pad', 'Article', 'In-app guide (placeholder)'),
  fromRemedy('54321', 'Article', 'In-app guide (placeholder)'),
  { id: 'x-1', title: '10-minute gentle stretching routine', category: 'Gentle movement', source: 'Calm Corner Wellness', kind: 'Video', trusted: false, blurb: 'A short external video of gentle stretches you can follow at your own pace.' },
  { id: 'x-2', title: 'What to know about period pain: a blog explainer', category: 'Education', source: 'The Quiet Hours Blog', kind: 'Article', trusted: false, blurb: 'A blog explainer about period pain from an outside publication.' },
  { id: 'x-3', title: 'Relaxing yoga flow for tough days', category: 'Relaxation', source: 'Willow Yoga Studio', kind: 'Video', trusted: false, blurb: 'A slow external yoga flow for days when you want to move a little.' },
  { id: 'x-4', title: 'Understanding your body: an educational guide', category: 'Education', source: 'Harbour Health Library', kind: 'Article', trusted: false, blurb: 'An educational page about how the body works, from an outside library.' },
]
