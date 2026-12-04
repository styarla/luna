export type Check = { label: string; optional?: boolean; pass: (events: string[]) => boolean }
export type TestScenario = { id: string; title: string; start: 'app' | 'keychain'; method?: 'NFC' | 'QR'; task: string; checks: Check[] }

const has = (prefix: string) => (ev: string[]) => ev.some((e) => e.startsWith(prefix))
const idx = (ev: string[], prefix: string) => ev.findIndex((e) => e.startsWith(prefix))
const after = (a: string, b: string) => (ev: string[]) => {
  const i = idx(ev, a)
  return i >= 0 && ev.slice(i + 1).some((e) => e.startsWith(b))
}

export const TEST_SCENARIOS: TestScenario[] = [
  {
    id: 's1',
    title: 'Understand the pouch, then build your kit',
    start: 'app',
    task: 'You’ve just received your care pouch. Find out how the pouch and the app work together. Then add “Wet wipes” to your kit and remove one item you don’t carry.',
    checks: [
      { label: 'Entered through Open App', pass: has('entry:app') },
      { label: 'Viewed the care pouch explanation', pass: has('pouch:viewed') },
      { label: 'Added a kit item', pass: has('kit:added') },
      { label: 'Deleted a kit item', pass: has('kit:deleted') },
    ],
  },
  {
    id: 's2',
    title: 'Set and edit a restock reminder',
    start: 'app',
    task: 'Your heat patches run out quickly. Set a monthly restock reminder for them, then change it to every two weeks.',
    checks: [
      { label: 'Saved a restock reminder', pass: has('reminder:saved') },
      { label: 'Edited a reminder after saving (saved twice)', pass: (ev) => ev.filter((e) => e === 'reminder:saved').length >= 2 },
      { label: 'No pouch tap needed', pass: (ev) => !has('keychain:open')(ev) },
    ],
  },
  {
    id: 's3',
    title: 'Restock after a reminder',
    start: 'app',
    task: 'Use “Show restock reminder notification” in the facilitator panel. When it appears, follow it to your kit and mark the item that needs restocking as restocked.',
    checks: [
      { label: 'Chose “View My Kit” from the notification', pass: has('reminder:notification:view') },
      { label: 'Marked an item as restocked', pass: after('reminder:notification:view', 'kit:restocked') },
    ],
  },
  {
    id: 's4',
    title: 'Check in by chatting with your buddy',
    start: 'keychain',
    method: 'NFC',
    task: 'You’re between classes and your cramps are bothering you. Tap your care pouch, chat with your buddy about how you feel, and save the check-in.',
    checks: [
      { label: 'Opened the buddy chat by tapping the pouch (NFC)', pass: has('keychain:open:NFC') },
      { label: 'Reached the check-in summary in the chat', pass: has('checkin:summary') },
      { label: 'Saved the check-in', pass: has('checkin:saved') },
      { label: 'Chose “Class” as location', optional: true, pass: has('checkin:saved:Class') },
    ],
  },
  {
    id: 's5',
    title: 'Reflect in the chat, then read it back',
    start: 'keychain',
    method: 'QR',
    task: 'Scan the QR label on your pouch. In the chat, start a reflection about your day and save it. Then find it again under Saved and read it.',
    checks: [
      { label: 'Opened the buddy chat by scanning the QR label', pass: has('keychain:open:QR') },
      { label: 'Saved a reflection', pass: has('reflection:saved') },
      { label: 'Opened the saved reflection afterwards', pass: after('reflection:saved', 'reflection:reviewed') },
    ],
  },
  {
    id: 's6',
    title: 'Contact a trusted friend',
    start: 'app',
    task: 'Open the app and let someone you trust know you could use some encouragement.',
    checks: [
      { label: 'Opened My Circle in the app', pass: has('circle:opened:app') },
      { label: 'Saw the confirmation screen before sending', pass: has('request:confirm:app') },
      { label: 'Sent a support request', pass: has('request:sent:app') },
    ],
  },
  {
    id: 's7',
    title: 'Receive a flower via the buddy chat',
    start: 'keychain',
    method: 'NFC',
    task: 'Tap your care pouch and go to your circle from the chat — no need to check in. Wait to see if anyone sends you something.',
    checks: [
      { label: 'Opened the buddy chat from the pouch', pass: has('keychain:open') },
      { label: 'Opened My Circle from the chat', pass: has('circle:opened:keychain') },
      {
        label: 'Did not need a check-in first',
        pass: (ev) => {
          const c = idx(ev, 'circle:opened:keychain')
          const k = idx(ev, 'checkin:saved')
          return c >= 0 && (k < 0 || k > c)
        },
      },
      { label: 'Received a virtual flower (use trigger below)', pass: has('gesture:flower') },
    ],
  },
  {
    id: 's8',
    title: 'Peek at the Comfort Zone (future feature)',
    start: 'app',
    task: 'From Home, take a look at the Comfort Zone. Find one trusted resource and one external resource and open each.',
    checks: [
      { label: 'Viewed a trusted resource', pass: has('comfort:resource:trusted') },
      { label: 'Viewed an external resource', pass: has('comfort:resource:external') },
    ],
  },
]
