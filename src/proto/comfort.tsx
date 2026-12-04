import { useEffect, useState } from 'react'
import { RESOURCES, type Resource } from './data'
import { useStore } from './store'
import { Btn, Card, Chip, Header, Icon, LinkBtn, Note, Screen, Section, StatusLabel, Tabs, Title } from './ui'

/**
 * Comfort Zone: P2, exploratory only. All content is fictional mock material.
 * Trusted resources are previously reviewed; external resources have NOT been reviewed.
 * Nothing here is medical advice, and no resource is described as medically approved.
 */

type P = { params?: Record<string, string> }
type TypeFilter = 'all' | 'Video' | 'Article'

/** The mock data labels in-app guides "(placeholder)"; show the plain attribution. */
const sourceName = (s: string) => s.replace(' (placeholder)', '')
const TRUSTED_GROUPS: { title: string; categories: string[] }[] = [
  { title: 'Gentle movement', categories: ['Gentle movement'] },
  { title: 'Relaxation exercises', categories: ['Relaxation & grounding', 'Relaxation'] },
  { title: 'Comfort activities', categories: ['Warmth', 'Rest', 'Food & drink', 'Emotional comfort'] },
]

/** Media placeholder: tinted tile with a play mark for videos or a page mark for articles. */
function Media({ r, tall }: { r: Resource; tall?: boolean }) {
  const tint = r.trusted ? (r.kind === 'Video' ? 'bg-teal-50 text-teal-600' : 'bg-champagne text-midnight') : 'bg-mist text-slate'
  return (
    <div className={`relative grid place-items-center ${tall ? 'aspect-video' : 'h-28'} ${tint}`}>
      {r.kind === 'Video' ? (
        <span aria-hidden className="grid size-12 place-items-center rounded-full bg-athena/90 shadow-float">
          <span className="ml-1 size-0 border-y-[8px] border-l-[13px] border-y-transparent border-l-current" />
        </span>
      ) : (
        <span aria-hidden className="grid size-12 place-items-center rounded-full bg-athena/90 shadow-float">
          <Icon name="note" size={24} className="text-current" />
        </span>
      )}
      <span className="absolute top-2.5 left-2.5">
        <StatusLabel tone="neutral">{r.kind === 'Video' ? 'Video' : 'Article'}</StatusLabel>
      </span>
    </div>
  )
}

function ReviewLabel({ r }: { r: Resource }) {
  return r.trusted ? (
    <StatusLabel tone="success" icon="check">
      Reviewed
    </StatusLabel>
  ) : (
    <StatusLabel tone="warn">External · not reviewed</StatusLabel>
  )
}

function ResourceCard({ r }: { r: Resource }) {
  const { push } = useStore()
  return (
    <article className={`overflow-hidden bg-athena ${r.trusted ? 'rounded-card border-[0.75px] border-line' : 'rounded-chip border border-dashed border-line'}`}>
      <Media r={r} />
      <div className="border-t border-line/40 p-4">
        <ReviewLabel r={r} />
        <h3 className="mt-2.5 text-[16px] leading-snug">{r.title}</h3>
        <div className="mt-1 text-[12.5px] font-semibold text-slate">
          {sourceName(r.source)} · {r.category}
        </div>
        <p className="mt-2 line-clamp-2 text-[13.5px] leading-relaxed text-graphite">{r.blurb}</p>
        <div className="mt-3">
          <Btn variant="secondary" size="sm" onClick={() => push('resource', { id: r.id })} className="w-full">
            View Resource
          </Btn>
        </div>
      </div>
    </article>
  )
}

export function ComfortZone() {
  const { pop, setTab } = useStore()
  const [tab, setLocal] = useState<'trusted' | 'explore'>('trusted')
  const [type, setType] = useState<TypeFilter>('all')
  const home = () => setTab('home')
  const circle = () => setTab('circle')

  const pool = RESOURCES.filter((r) => r.trusted === (tab === 'trusted'))
  const shown = pool.filter((r) => type === 'all' || r.kind === type)
  const groups =
    tab === 'trusted'
      ? TRUSTED_GROUPS.map((g) => ({ title: g.title, items: shown.filter((r) => g.categories.includes(r.category)) }))
      : [
          { title: 'Selected videos', items: shown.filter((r) => r.kind === 'Video') },
          { title: 'Articles & educational content', items: shown.filter((r) => r.kind === 'Article') },
        ]
  // Anything in a category we didn't anticipate still appears, so no mock resource is ever hidden.
  const grouped = new Set(groups.flatMap((g) => g.items.map((r) => r.id)))
  const rest = shown.filter((r) => !grouped.has(r.id))
  if (rest.length) groups.push({ title: 'More', items: rest })

  return (
    <Screen
      header={<Header title="Comfort Zone" onBack={pop} />}
      footer={
        <div className="grid grid-cols-2 gap-2">
          <Btn variant="secondary" onClick={home} size="sm" className="w-full">
            Back to Home
          </Btn>
          <Btn variant="secondary" onClick={circle} size="sm" className="w-full">
            Go to My Circle
          </Btn>
        </div>
      }
    >
      <StatusLabel tone="info">P2 · Early preview</StatusLabel>
      <div className="mt-3">
        <Title sub="Gentle ideas to try on harder days. General information only, not medical advice.">Relief resources</Title>
      </div>

      <div className="mt-5">
        <Tabs
          label="Resource source"
          value={tab}
          onChange={(v) => (setLocal(v), setType('all'))}
          tabs={[
            { id: 'trusted', label: 'Trusted Resources' },
            { id: 'explore', label: 'Explore Resources' },
          ]}
        />
      </div>

      {tab === 'trusted' ? (
        <div className="mt-4 flex gap-3 rounded-card bg-teal-50 p-4">
          <Icon name="check" size={20} className="mt-0.5 text-teal-600" />
          <p className="text-[13px] leading-relaxed text-teal-700">
            <span className="font-bold">Reviewed for Luna.</span> Gentle movement, relaxation and comfort ideas chosen for this app. They’re general suggestions, not medical advice or treatment.
          </p>
        </div>
      ) : (
        <div className="mt-4 rounded-chip border border-dashed border-line bg-peach-100/50 p-4 text-[13px] leading-relaxed text-graphite">
          <span className="font-bold">External and not reviewed.</span> These come from outside sources that Luna hasn’t checked, so please don’t treat them as medical advice. If pain is severe or unusual, speak to a health professional.
        </div>
      )}

      {/* Filter: content type */}
      <div className="mt-5 -mx-5 overflow-x-auto px-5 pb-1" role="group" aria-label="Filter by content type">
        <div className="flex w-max gap-2">
          {(
            [
              ['all', 'All'],
              ['Video', 'Videos'],
              ['Article', 'Articles'],
            ] as const
          ).map(([k, l]) => (
            <Chip key={k} label={l} selected={type === k} onClick={() => setType(k)} />
          ))}
        </div>
      </div>

      <div role="tabpanel" aria-label={tab === 'trusted' ? 'Trusted resources' : 'Explore resources'}>
        {shown.length === 0 ? (
          <div className="mt-5">
            <Card dashed>
              <div className="text-[14px] text-slate">No {type === 'Video' ? 'videos' : 'articles'} in this list right now.</div>
              <div className="mt-2">
                <LinkBtn onClick={() => setType('all')}>Show everything</LinkBtn>
              </div>
            </Card>
          </div>
        ) : (
          groups
            .filter((g) => g.items.length)
            .map((g) => (
              <Section key={g.title} title={g.title} className="!mt-6">
                <div className="space-y-4">
                  {g.items.map((r) => (
                    <ResourceCard key={r.id} r={r} />
                  ))}
                </div>
              </Section>
            ))
        )}
      </div>
    </Screen>
  )
}

export function ResourceScreen({ params }: P) {
  const { pop, log, toast } = useStore()
  const r = RESOURCES.find((x) => x.id === params?.id)
  const [opened, setOpened] = useState(false)
  useEffect(() => {
    if (r) log(`comfort:resource:${r.trusted ? 'trusted' : 'external'}`)
  }, [r, log])
  if (!r)
    return (
      <Screen header={<Header title="Resource" onBack={pop} />}>
        <p className="text-slate">This resource isn’t available.</p>
      </Screen>
    )
  return (
    <Screen header={<Header title={r.trusted ? 'Trusted resource' : 'External resource'} onBack={pop} />}>
      <div className={`overflow-hidden ${r.trusted ? 'rounded-card' : 'rounded-chip border border-dashed border-line'}`}>
        <Media r={r} tall />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <ReviewLabel r={r} />
        <StatusLabel tone="neutral">{r.category}</StatusLabel>
      </div>
      <h2 className="mt-3 text-[22px] leading-tight">{r.title}</h2>
      <div className="mt-1.5 text-[13px] font-semibold text-slate">Source: {sourceName(r.source)}</div>

      {r.trusted ? (
        <>
          <p className="mt-4 text-[14.5px] leading-relaxed text-graphite">{r.blurb}</p>
          {r.steps && (
            <Section title="Steps" className="!mt-5">
              <ol className="space-y-2">
                {r.steps.map((s, i) => (
                  <li key={s} className="flex gap-3 rounded-control border-[0.75px] border-line bg-athena p-3 text-[14px]">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-champagne text-[13px] font-bold">{i + 1}</span>
                    {s}
                  </li>
                ))}
              </ol>
            </Section>
          )}
          <div className="mt-5">
            <Note>Reviewed for this app. A general comfort idea, not medical advice. Stop if anything feels wrong.</Note>
          </div>
        </>
      ) : (
        <>
          <div className="mt-4 rounded-chip border border-dashed border-line bg-peach-100/50 p-4 text-[13.5px] leading-relaxed text-graphite">
            <div className="font-bold">Not reviewed by Luna</div>
            This is an external resource. We haven’t checked it, and it isn’t medical advice. {opened ? '' : 'Opening it would take you outside the app.'}
          </div>
          <p className="mt-4 text-[14.5px] leading-relaxed text-graphite">{r.blurb}</p>
          <div className="mt-5">
            {opened ? (
              <Card dashed>
                <div className="text-[15px] font-semibold">Opened externally (simulated)</div>
                <div className="mt-1 text-[13px] text-slate">In a real version this would open {sourceName(r.source)} in your browser.</div>
              </Card>
            ) : (
              <Btn
                icon="arrow"
                onClick={() => {
                  setOpened(true)
                  toast('Simulated: opening external site')
                }}
              >
                Continue to {sourceName(r.source)}
              </Btn>
            )}
          </div>
        </>
      )}
      <div className="mt-4">
        <Btn variant="secondary" onClick={pop}>
          Back to resources
        </Btn>
      </div>
    </Screen>
  )
}
