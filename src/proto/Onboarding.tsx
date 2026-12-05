import { useState } from 'react'
import { useStore } from './store'
import { AvatarPicker, BuddyForm, ConsentForm, PrefsForm, ProfileForm } from './forms'
import { Btn, BuddyAvatar, ChatBubble, Check, Header, HeaderAction, Icon, LunaLogo, Pouch, Screen, Steps, Title } from './ui'

const STEPS = ['welcome', 'how', 'profile', 'prefs', 'avatar', 'buddy', 'privacy', 'done'] as const

export default function Onboarding() {
  const { d, set, go, toast, log, onboardingDest, onboardingVia, selectedProfileAvatarId, setSelectedProfileAvatarId } = useStore()
  const [i, setI] = useState(0)
  const [profile, setProfile] = useState(d.profile)
  const [prefs, setPrefs] = useState(d.prefs)
  const [avatarId, setAvatarId] = useState(selectedProfileAvatarId)
  const [buddyName, setBuddyName] = useState(d.buddyName === 'Buddy' ? '' : d.buddyName)
  const [consent, setConsent] = useState(d.consent)
  const [agreed, setAgreed] = useState(false)
  const step = STEPS[i]
  const next = () => setI((n) => Math.min(n + 1, STEPS.length - 1))
  const back = () => setI((n) => Math.max(n - 1, 0))
  // Everything before privacy is optional; privacy/consent is the one step that can't be skipped.
  const skipToPrivacy = () => setI(STEPS.indexOf('privacy'))

  const finish = () => {
    setSelectedProfileAvatarId(avatarId)
    // Someone who came in by tapping or scanning their pouch has just used it, so it counts as linked
    // and they go straight to their buddy chat instead of being asked to link it again.
    const via = onboardingDest === 'tap' ? onboardingVia : null
    set((cur) => ({
      ...cur,
      onboarded: true,
      signedIn: true,
      email: cur.email || 'you@example.com',
      profile,
      prefs,
      buddyName: buddyName.trim() || 'Buddy',
      consent: { ...consent, accepted: true },
      ...(via ? { paired: via, pairedOn: 'Today', lastOpen: { method: via, when: 'Just now' } } : {}),
    }))
    if (via) {
      log(`keychain:open:${via}`)
      toast('Pouch linked')
      go('keychain')
      return
    }
    go(onboardingDest)
  }

  const progress = i > 0 && i < STEPS.length - 1 && (
    <div className="mb-6">
      <div className="mb-2 text-[12px] font-bold tracking-wider text-slate uppercase">
        Step {i} of {STEPS.length - 2}
        {(step === 'profile' || step === 'prefs') && ' · Optional'}
      </div>
      <Steps step={i - 1} total={STEPS.length - 2} />
    </div>
  )

  const skip = (step === 'how' || step === 'profile' || step === 'prefs' || step === 'avatar' || step === 'buddy') && <HeaderAction onClick={next}>Skip</HeaderAction>
  const header = i > 0 && step !== 'done' ? <Header title={<LunaLogo size={20} />} onBack={back} right={skip} /> : undefined

  if (step === 'welcome')
    return (
      <Screen
        footer={
          <>
            <Btn onClick={next} icon="arrow">
              Get started
            </Btn>
            <Btn variant="ghost" onClick={skipToPrivacy}>
              Skip setup for now
            </Btn>
            <p className="text-center text-[12px] text-slate">Takes about 2 minutes. Everything except privacy is optional.</p>
          </>
        }
      >
        <div className="flex justify-center pt-1">
          <LunaLogo size={36} />
        </div>
        <div className="mt-5 rounded-card bg-champagne/50 px-4 pt-5 pb-3">
          <div className="flex justify-center">
            <Pouch size={236} />
          </div>
          <p className="mt-1 text-center text-[12px] font-bold tracking-wider text-midnight uppercase">Your Luna care pouch</p>
        </div>
        <div className="mt-6">
          <Title as="h1" sub="Luna pairs a keychain pouch for your period essentials with a gentle app: restock reminders, a buddy to talk with, and the people who’ve got your back.">Period pain is real. You don’t have to handle it alone.</Title>
        </div>
        <ul className="mt-5 space-y-3 text-[14px] text-graphite">
          {['Keep your essentials ready, with restock reminders', 'Tap your pouch to check in with your buddy', 'Receive encouragement from your trusted circle'].map((t) => (
            <li key={t} className="flex items-center gap-3">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-champagne text-midnight">
                <Check />
              </span>
              {t}
            </li>
          ))}
        </ul>
      </Screen>
    )

  if (step === 'how')
    return (
      <Screen header={header} footer={<Btn onClick={next}>Continue</Btn>}>
        {progress}
        <Title as="h1" sub="Your pouch is the key. Tap or scan it and your buddy opens a private chat.">How Luna works</Title>

        <div className="mt-5 rounded-card bg-champagne/50 px-3 pt-4 pb-3">
          <div className="flex justify-center">
            <Pouch size={300} labels />
          </div>
        </div>

        <div className="mt-5 space-y-3">
          <div className="flex gap-3 rounded-card border-[0.75px] border-line bg-athena p-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-teal-50 text-teal-600">
              <Icon name="kit" size={20} />
            </span>
            <div>
              <h3 className="text-[15px]">Tap (NFC) or scan (QR)</h3>
              <p className="mt-1 text-[13px] leading-relaxed text-slate">Hold your phone to the tag, or scan the QR label. Either opens the same chat. The tag only holds a link: no health data, no name.</p>
            </div>
          </div>

          <div className="rounded-card bg-rose-50 p-4">
            <div className="flex items-center gap-3">
              <BuddyAvatar size={44} />
              <div>
                <h3 className="text-[15px]">Meet your digital buddy</h3>
                <p className="text-[12.5px] text-graphite">Check-ins and reflections happen in conversation.</p>
              </div>
            </div>
            <div className="mt-3">
              <ChatBubble from="buddy">Hey! I’m glad you’re here. How are you feeling today?</ChatBubble>
            </div>
          </div>
        </div>
      </Screen>
    )

  if (step === 'profile')
    return (
      <Screen header={header} footer={<Btn onClick={next}>Continue</Btn>}>
        {progress}
        <Title as="h1" sub="Helps your buddy greet you. You can change this later.">A little about you</Title>
        <div className="mt-7">
          <ProfileForm value={profile} onChange={setProfile} />
        </div>
      </Screen>
    )

  if (step === 'prefs')
    return (
      <Screen header={header} footer={<Btn onClick={next}>Continue</Btn>}>
        {progress}
        <Title as="h1" sub="We’ll use this to shape how your buddy and circle support you.">Your support preferences</Title>
        <div className="mt-7">
          <PrefsForm value={prefs} onChange={setPrefs} />
        </div>
      </Screen>
    )

  if (step === 'avatar')
    return (
      <Screen
        header={header}
        footer={
          <div className="flex gap-3">
            <Btn variant="secondary" className="!w-auto flex-1" onClick={back}>
              Back
            </Btn>
            <Btn
              className="!w-auto flex-[2]"
              onClick={() => {
                setSelectedProfileAvatarId(avatarId)
                next()
              }}
            >
              Continue
            </Btn>
          </div>
        }
      >
        {progress}
        <Title as="h1" sub="Pick an avatar that feels like you. You can always change it later!">Choose your little look!</Title>
        <div className="mt-6">
          <AvatarPicker value={avatarId} onChange={setAvatarId} />
        </div>
      </Screen>
    )

  if (step === 'buddy')
    return (
      <Screen header={header} footer={<Btn onClick={next}>{buddyName.trim() ? `Continue with ${buddyName.trim()}` : 'Continue'}</Btn>}>
        {progress}
        <Title as="h1" sub="Your buddy lives in the chat you open from your care pouch, and in the app.">Meet your buddy</Title>
        <div className="mt-6">
          <BuddyForm name={buddyName} onChange={setBuddyName} />
        </div>
        <div className="mt-5">
          <ChatBubble from="buddy">Hi, I’m {buddyName.trim() || 'your buddy'}. Tap your pouch any time and I’ll be here.</ChatBubble>
        </div>
      </Screen>
    )

  if (step === 'privacy')
    return (
      <Screen
        header={header}
        footer={
          <>
            <button type="button" onClick={() => setAgreed(!agreed)} className="flex min-h-12 w-full items-center gap-3 text-left text-[14px]">
              <span className={`grid size-6 shrink-0 place-items-center rounded-chip border-[0.75px] ${agreed ? 'border-teal bg-teal text-athena' : 'border-line bg-athena'}`}>{agreed && <Check />}</span>
              I understand how my information is used.
            </button>
            <Btn onClick={next} disabled={!agreed}>
              Agree and continue
            </Btn>
          </>
        }
      >
        {progress}
        <Title as="h1" sub="Plain-language summary. You can change these any time.">Your privacy</Title>
        <div className="mt-6">
          <ConsentForm value={consent} onChange={setConsent} />
        </div>
      </Screen>
    )

  return (
    <Screen footer={<Btn onClick={finish}>{onboardingDest === 'tap' ? `Open ${buddyName.trim() || 'your buddy'}` : 'Go to Home'}</Btn>}>
      <div className="flex flex-col items-center pt-10 text-center">
        <BuddyAvatar size={160} />
        <div className="mt-3 text-[18px] font-bold">{buddyName.trim() || 'Buddy'}</div>
        <div className="mt-8">
          <Title as="h1" sub="Here’s how it works:">You’re all set{profile.name ? `, ${profile.name}` : ''}</Title>
        </div>
        <div className="mt-6 w-full space-y-3 text-left">
          <div className="rounded-card border-[0.75px] border-line p-4">
            <h3 className="text-[15px]">Open the app</h3>
            <div className="mt-1 text-[13px] text-slate">Manage your care kit and restock reminders, and connect with your circle.</div>
          </div>
          <div className="rounded-card border-[0.75px] border-line p-4">
            <h3 className="text-[15px]">Tap your care pouch</h3>
            <div className="mt-1 text-[13px] text-slate">Chat with {buddyName.trim() || 'your buddy'} for a check-in or reflection.</div>
          </div>
        </div>
      </div>
    </Screen>
  )
}
