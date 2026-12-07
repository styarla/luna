import { useEffect, useRef, type ReactNode } from 'react'
import { asset } from './assets'
import { initials, PROFILE_AVATARS, type ProfileAvatarId } from './data'
import { useStore } from './store'

/* =====================================================================
 * Luna design system
 * Tokens live in src/index.css (@theme). Components below follow the
 * "Components", "Atoms / Chat" and "Branding" frames of the design file.
 * ===================================================================== */


/* ---------------- Icons (tintable via currentColor) ---------------- */
const ICON_FILES = {
  home: '4412c.svg',
  kit: '99ffc.svg',
  circle: '31ca5.svg',
  note: '0ced9.svg',
  flower: 'f8d4e.svg',
  search: 'faed8.svg',
  check: 'b38dd.svg',
  arrow: 'b0a34.svg',
  chevron: 'e081c.svg',
  reminder: '0d4c6.svg',
  plus: 'plus.svg',
} as const
export type IconName = keyof typeof ICON_FILES

/** Design-file line icon, tinted with the current text colour. */
export function Icon({ name, size = 24, className = '' }: { name: IconName; size?: number; className?: string }) {
  return <span aria-hidden className={`luna-icon ${className}`} style={{ width: size, height: size, ['--icon' as string]: `url(${asset(ICON_FILES[name])})` }} />
}

/** Generic decorative glyph used where a screen previously showed a placeholder icon. */
export function Glyph({ size = 22, className = '', name = 'flower' }: { size?: number; className?: string; name?: IconName }) {
  return <Icon name={name} size={size} className={`text-lavender ${className}`} />
}

export function Chevron({ dir = 'right', className = '' }: { dir?: 'right' | 'left'; className?: string }) {
  return <Icon name="chevron" size={20} className={`${dir === 'left' ? 'rotate-180' : ''} ${className}`} />
}

export function Check({ className = '' }: { className?: string }) {
  return <Icon name="check" size={16} className={className} />
}

/* ---------------- Brand ---------------- */
/** The Luna flower mark (brand asset, unmodified). */
export function LunaMark({ size = 32, className = '' }: { size?: number; className?: string }) {
  return <img src={asset('654ba.svg')} width={size} height={size} alt="" aria-hidden className={`shrink-0 ${className}`} style={{ width: size, height: size }} />
}

/** Mark + "Luna" wordmark set in Literata Regular as in the Branding frame. */
export function LunaLogo({ size = 40, stacked, className = '' }: { size?: number; stacked?: boolean; className?: string }) {
  return (
    <div className={`flex items-center ${stacked ? 'flex-col gap-2' : 'gap-2.5'} ${className}`} role="img" aria-label="Luna">
      <LunaMark size={size} />
      <span aria-hidden className="font-serif leading-none text-ink" style={{ fontSize: size * 1.0 }}>
        Luna
      </span>
    </div>
  )
}

export type FlowerColor = 'purple' | 'burgundy' | 'teal'
const FLOWERS: Record<FlowerColor, string> = { purple: '9bad5.svg', burgundy: '97c25.svg', teal: '76c1e.svg' }
/** Flower with stem from the Atoms frame. */
export function FlowerSprig({ color = 'purple', size = 62, className = '', style }: { color?: FlowerColor; size?: number; className?: string; style?: React.CSSProperties }) {
  return <img src={asset(FLOWERS[color])} alt="" aria-hidden width={size} height={(size * 40) / 62} className={`shrink-0 ${className}`} style={{ width: size, height: (size * 40) / 62, ...style }} />
}

/* ---------------- Buttons ---------------- */
type BtnProps = {
  children: ReactNode
  onClick?: () => void
  variant?: 'primary' | 'secondary' | 'accent' | 'ghost'
  size?: 'lg' | 'sm'
  disabled?: boolean
  className?: string
  /** Accessible name when the visible text alone is ambiguous (e.g. repeated "Delete"). */
  label?: string
  /** Trailing icon from the design set (arrow in the reference frames; check for confirm actions). */
  icon?: 'arrow' | 'check' | null
  /** Leading icon, shown before the label (e.g. plus for "add" actions). */
  iconLeft?: 'plus' | null
}
export function Btn({ children, onClick, variant = 'primary', size = 'lg', disabled, className = '', icon, iconLeft, label }: BtnProps) {
  const text = size === 'lg' ? 'text-[13px] min-h-12 px-5' : 'text-[12px] min-h-11 px-4'
  const width = size === 'lg' ? 'w-full' : 'w-auto'
  if (variant === 'ghost')
    return (
      <button type="button" aria-label={label} onClick={onClick} disabled={disabled} className={`t-link flex min-h-11 ${width} items-center justify-center gap-2 rounded-pill px-4 text-[14px] transition active:opacity-70 disabled:cursor-not-allowed disabled:opacity-40 ${className}`}>
        {children}
      </button>
    )
  const v =
    variant === 'primary'
      ? 'bg-teal-600 text-athena active:bg-teal-700 disabled:bg-disabled disabled:text-line'
      : variant === 'accent'
        ? 'bg-sun text-ink active:bg-sun-600 disabled:bg-disabled disabled:text-line'
        : 'border-[0.75px] border-line bg-athena text-graphite active:bg-champagne disabled:border-disabled disabled:bg-athena disabled:text-stone'
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`flex ${width} items-center justify-center gap-1.5 rounded-pill font-bold tracking-wide uppercase transition select-none disabled:cursor-not-allowed ${text} ${v} ${className}`}
    >
      {iconLeft && <Icon name={iconLeft} size={size === 'lg' ? 14 : 12} />}
      {children}
      {icon && <Icon name={icon} size={size === 'lg' ? 12 : 10} />}
    </button>
  )
}

export function LinkBtn({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="t-link min-h-11 min-w-11 rounded-lg px-1 text-[13px] active:opacity-70">
      {children}
    </button>
  )
}

/* ---------------- Surfaces ---------------- */
export function Card({ children, className = '', onClick, dashed }: { children: ReactNode; className?: string; onClick?: () => void; dashed?: boolean }) {
  const base = dashed ? 'rounded-chip border-dashed border-[0.75px] border-line bg-athena' : 'rounded-card border-[0.75px] border-line bg-athena'
  const cls = `block w-full border p-4 text-left ${base} ${className}`
  if (onClick)
    return (
      <button type="button" onClick={onClick} className={`${cls} transition active:bg-champagne/40`}>
        {children}
      </button>
    )
  return <div className={cls}>{children}</div>
}

/** Information bubble: dashed outline, flower mark and soft grey copy. */
export function Note({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-chip border border-dashed border-line bg-athena p-3.5 text-[13px] leading-relaxed text-slate">
      <Icon name="flower" size={20} className="mt-0.5 text-slate" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}

export function IconTile({ size = 44, name }: { size?: number; name?: IconName }) {
  return (
    <div className="grid shrink-0 place-items-center rounded-full bg-champagne" style={{ width: size, height: size }}>
      {name && <Icon name={name} size={size * 0.5} className="text-midnight" />}
    </div>
  )
}

/** List item: rounded outline, champagne leading circle, bold midnight title, grey description. */
export function Row({ title, desc, onClick, right, leading }: { title: string; desc?: string; onClick?: () => void; right?: ReactNode; leading?: ReactNode }) {
  const body = (
    <>
      {leading ?? <IconTile size={36} />}
      <div className="min-w-0 flex-1">
        <div className="text-[12.5px] leading-snug font-bold tracking-wide text-midnight uppercase">{title}</div>
        {desc && <div className="mt-0.5 text-[13px] leading-snug text-slate">{desc}</div>}
      </div>
      {right}
      {onClick && <Chevron className="text-slate" />}
    </>
  )
  const cls = 'flex min-h-16 w-full items-center gap-3 px-3.5 py-3 text-left'
  return onClick ? (
    <button type="button" onClick={onClick} className={`${cls} transition active:bg-champagne/40`}>
      {body}
    </button>
  ) : (
    <div className={cls}>{body}</div>
  )
}

/** Stack of list items. Each direct child is drawn as its own outlined list item. */
export function List({ children }: { children: ReactNode }) {
  return <div className="space-y-2 [&>*]:overflow-hidden [&>*]:rounded-control [&>*]:border-[0.75px] [&>*]:border-line [&>*]:bg-athena">{children}</div>
}

export function Section({ title, action, children, className = '' }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`mt-7 ${className}`}>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-[12px] font-bold tracking-wider text-slate uppercase">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  )
}

/* ---------------- Bars & layout ---------------- */
export function Header({ title, onBack, right, backLabel = 'Back' }: { title?: ReactNode; onBack?: () => void; right?: ReactNode; backLabel?: string }) {
  return (
    <div className="flex h-14 shrink-0 items-center gap-2 border-b border-fog bg-athena px-2">
      <div className="w-24">
        {onBack && (
          <button type="button" onClick={onBack} className="flex h-11 items-center gap-0.5 rounded-pill pr-3 pl-1 text-[13px] font-bold text-graphite active:bg-champagne">
            <Chevron dir="left" />
            {backLabel}
          </button>
        )}
      </div>
      {typeof title === 'string' ? (
        <h1 className="flex-1 truncate text-center text-[16px] font-semibold">{title}</h1>
      ) : (
        <div className="flex-1 truncate text-center text-[16px] font-semibold">{title}</div>
      )}
      <div className="flex w-24 justify-end">{right}</div>
    </div>
  )
}

/** Application header with the Luna mark, used on the tab root screens. */
export function AppBar({ title, right }: { title?: string; right?: ReactNode }) {
  return (
    <div className="flex h-14 shrink-0 items-center justify-between border-b border-fog bg-athena px-5">
      <div className="flex items-center gap-2" role="img" aria-label={title ? `Luna · ${title}` : 'Luna'}>
        <LunaMark size={28} />
        <span aria-hidden className="font-serif text-[24px] leading-none">
          Luna
        </span>
      </div>
      {title ? <h1 className="text-[12px] font-bold tracking-wider text-slate uppercase">{title}</h1> : right}
    </div>
  )
}

export function HeaderAction({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="t-link h-11 rounded-pill px-3 text-[13px] active:opacity-70">
      {children}
    </button>
  )
}

export function Screen({ header, children, footer, className = '' }: { header?: ReactNode; children: ReactNode; footer?: ReactNode; className?: string }) {
  return (
    <div className="flex h-full min-h-0 flex-col bg-athena">
      {header}
      <div className={`min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-5 pt-5 pb-8 ${className}`}>{children}</div>
      {footer && <div className="shrink-0 space-y-2 border-t border-fog bg-athena px-5 pt-3 pb-5">{footer}</div>}
    </div>
  )
}

/** In-page title. An h2 by default (the screen header is the h1); pass as="h1" on screens without a titled header. */
export function Title({ children, sub, as: Tag = 'h2' }: { children: ReactNode; sub?: ReactNode; as?: 'h1' | 'h2' }) {
  return (
    <div>
      <Tag className="text-[22px] leading-tight">{children}</Tag>
      {sub && <p className="mt-2 text-[14px] leading-relaxed text-slate">{sub}</p>}
    </div>
  )
}

/* ---------------- Primary navigation ---------------- */
type NavItem = { key: string; label: string; icon: IconName | 'profile' }
/** Floating lavender pill nav, per the Navigation Bar component. */
export function NavBar({ items, active, onSelect, current }: { items: NavItem[]; active: string; onSelect: (k: string) => void; current: boolean }) {
  return (
    <nav aria-label="Main" data-nav className="shrink-0 bg-athena px-4 pt-2 pb-3 sm:pb-4">
      <div className="grid grid-cols-4 gap-1 rounded-shell bg-lavender p-1.5">
        {items.map((it) => {
          const on = active === it.key
          return (
            <button
              key={it.key}
              type="button"
              onClick={() => onSelect(it.key)}
              aria-current={on && current ? 'page' : undefined}
              className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-shell transition ${on ? 'bg-athena text-lavender active:bg-champagne' : 'text-athena active:bg-lavender-600'}`}
            >
              {it.icon === 'profile' ? (
                <img src={asset('25272.png')} alt="" aria-hidden width={24} height={24} className={`size-6 rounded-full ${on ? 'ring-2 ring-lavender' : ''}`} />
              ) : (
                <Icon name={it.icon} size={22} />
              )}
              <span className="text-[11px] leading-none font-bold tracking-wide uppercase">{it.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

/* ---------------- Controls ---------------- */
export function Chip({ label, selected, onClick, disabled }: { label: string; selected?: boolean; onClick?: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      className={`flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-pill border-[0.75px] px-4 text-[14px] transition disabled:cursor-not-allowed disabled:border-fog disabled:text-stone ${
        selected ? 'border-ink bg-champagne font-bold text-ink' : 'border-ink/60 bg-athena text-ink active:bg-champagne/50'
      }`}
    >
      {selected && <Check />}
      {label}
    </button>
  )
}

/** Segmented status control (Available · Running Low · Needs Restock). */
export function Segmented<T extends string>({ options, value, onChange, label }: { options: { id: T; label: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="grid gap-0.5 rounded-chip bg-champagne p-0.5" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map((o) => {
        const on = o.id === value
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.id)}
            className={`min-h-11 rounded-chip px-1 text-[12px] leading-tight font-semibold transition active:scale-[0.98] ${on ? 'border-[0.6px] border-ink bg-champagne text-ink shadow-[inset_0_0_0_1px_rgb(255_253_253/0.6)]' : 'border-[0.6px] border-transparent text-ink/80 active:bg-athena/60'}`}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

/** Pill tab switcher (champagne track, outlined selected tab). Arrow keys move between tabs. */
export function Tabs<T extends string>({ tabs, value, onChange, label }: { tabs: { id: T; label: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const i = tabs.findIndex((t) => t.id === value)
    const next = e.key === 'ArrowRight' ? (i + 1) % tabs.length : e.key === 'ArrowLeft' ? (i - 1 + tabs.length) % tabs.length : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : -1
    if (next < 0) return
    e.preventDefault()
    onChange(tabs[next].id)
    ;(e.currentTarget.querySelectorAll('[role=tab]')[next] as HTMLElement | undefined)?.focus()
  }
  return (
    <div role="tablist" aria-label={label} onKeyDown={onKey} className="grid gap-1 rounded-pill bg-champagne p-1" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
      {tabs.map((t) => {
        const on = t.id === value
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(t.id)}
            className={`min-h-11 rounded-pill px-2 text-[12px] leading-tight font-bold tracking-wide uppercase transition ${on ? 'border-[0.6px] border-ink bg-athena text-ink' : 'border-[0.6px] border-transparent text-graphite active:bg-athena/60'}`}
          >
            {t.label}
          </button>
        )
      })}
    </div>
  )
}

/** Heart-knob slider from the Atoms frame (asset rotated to horizontal). */
export function Switch({ checked }: { checked: boolean }) {
  return (
    <span className="relative block h-[22px] w-14 shrink-0" aria-hidden>
      <img src={asset(checked ? 'ddbb8.svg' : '4eabd.svg')} alt="" className="absolute top-1/2 left-1/2 h-14 w-[22px] -translate-x-1/2 -translate-y-1/2 -rotate-90" />
    </span>
  )
}

export function Toggle({ checked, onChange, label, desc, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; desc?: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={checked} disabled={disabled} onClick={() => onChange(!checked)} className="flex min-h-14 w-full items-center gap-4 py-3 text-left disabled:opacity-40">
      <div className="flex-1">
        <div className="text-[14px] font-semibold">{label}</div>
        {desc && <div className="mt-0.5 text-[13px] leading-snug text-slate">{desc}</div>}
      </div>
      <Switch checked={checked} />
    </button>
  )
}

/** Compact − / + stepper for quantities and day counts. */
export function Stepper({ value, onChange, min = 1, max = 20, decLabel, incLabel, format }: { value: number; onChange: (v: number) => void; min?: number; max?: number; decLabel: string; incLabel: string; format?: (v: number) => string }) {
  const btn = 'grid size-12 place-items-center rounded-control border-[0.75px] border-line bg-athena text-[22px] leading-none transition active:bg-champagne disabled:border-fog disabled:text-stone'
  return (
    <div role="group" className="flex items-center gap-3">
      <button type="button" aria-label={decLabel} disabled={value <= min} onClick={() => onChange(value - 1)} className={btn}>
        −
      </button>
      <div className="min-w-16 text-center text-[22px] font-bold" aria-live="polite">
        {format ? format(value) : value}
      </div>
      <button type="button" aria-label={incLabel} disabled={value >= max} onClick={() => onChange(value + 1)} className={btn}>
        +
      </button>
    </div>
  )
}

/** Radio / bullet marker from the Atoms frame. */
export function Radio({ on }: { on: boolean }) {
  return <img src={asset(on ? '1855d.svg' : '8f56b.svg')} alt="" aria-hidden className="size-5 shrink-0" />
}

export function Field({
  label,
  value,
  onChange,
  placeholder,
  multiline,
  type = 'text',
  error,
  success,
  hint,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  multiline?: boolean
  type?: string
  error?: string
  success?: boolean
  hint?: string
}) {
  const tone = error ? 'border-burgundy focus:ring-burgundy' : success ? 'border-teal focus:ring-teal' : 'border-line focus:border-teal focus:ring-teal'
  const cls = `mt-2 w-full rounded-control border-[0.75px] bg-athena px-4 text-[15px] outline-none placeholder:text-line focus:ring-1 ${tone}`
  return (
    <label className="block">
      <span className="text-[13px] font-bold text-graphite">{label}</span>
      {multiline ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={4} aria-invalid={!!error} className={`${cls} resize-none py-3`} />
      ) : (
        <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-invalid={!!error} className={`${cls} h-13`} />
      )}
      {(error || hint) && <span className={`mt-1.5 block text-[12px] ${error ? 'text-burgundy' : 'text-slate'}`}>{error || hint}</span>}
    </label>
  )
}

/** Rounded search / reply field shell (Search Bar, Chat Reply Bar). */
export function SearchBar({ value, onChange, placeholder = 'What are you looking for?', label = 'Search' }: { value: string; onChange: (v: string) => void; placeholder?: string; label?: string }) {
  return (
    <label className="flex h-11 items-center gap-2.5 rounded-pill border-[0.75px] border-plum bg-athena px-3.5 focus-within:ring-2 focus-within:ring-teal">
      <Icon name="search" size={18} className="text-plum" />
      <input type="search" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-line" />
    </label>
  )
}

/* ---------------- Status, progress, feedback ---------------- */
export type Tone = 'neutral' | 'success' | 'warn' | 'alert' | 'info'
const TONES: Record<Tone, string> = {
  neutral: 'bg-champagne text-ink',
  success: 'bg-teal-50 text-teal-700',
  warn: 'bg-peach-100 text-champagne-700',
  alert: 'bg-rose-50 text-burgundy',
  info: 'bg-lavender-100/60 text-lavender-600',
}
export function StatusLabel({ children, tone = 'neutral', icon }: { children: ReactNode; tone?: Tone; icon?: IconName }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-label px-2.5 py-1 text-[11px] leading-none font-bold ${TONES[tone]}`}>
      {icon && <Icon name={icon} size={11} />}
      {children}
    </span>
  )
}

/** Segmented progress bar (complete = lavender, incomplete = fog). */
export function Steps({ step, total }: { step: number; total: number }) {
  return (
    <div className="flex gap-2" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step + 1} aria-label={`Step ${step + 1} of ${total}`}>
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} className={`h-[3px] flex-1 rounded-full ${i <= step ? 'bg-lavender' : 'bg-fog'}`} />
      ))}
    </div>
  )
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)} className="h-[3px] w-full rounded-full bg-fog">
      <div className="h-full rounded-full bg-lavender transition-all" style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }} />
    </div>
  )
}

export function Toast({ message }: { message: string }) {
  return (
    <div className="luna-rise flex items-center gap-2.5 rounded-control bg-midnight px-4 py-3 text-[14px] font-semibold text-athena shadow-float">
      <LunaMark size={18} className="rounded-full bg-athena p-[2px]" />
      <span>{message}</span>
    </div>
  )
}

/** Confirmation / information dialog. Renders inside the device frame; traps focus, closes on Escape, scrolls if tall. */
export function Dialog({ title, children, actions, onClose }: { title: string; children?: ReactNode; actions: ReactNode; onClose?: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    ref.current?.focus()
    return () => prev?.focus?.()
  }, [])
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') return onClose?.()
    if (e.key !== 'Tab') return
    const f = [...(ref.current?.querySelectorAll<HTMLElement>('button:not([disabled]), [href], input, textarea, [tabindex]:not([tabindex="-1"])') ?? [])]
    if (!f.length) return
    const first = f[0]
    const last = f[f.length - 1]
    if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) (e.preventDefault(), last.focus())
    else if (!e.shiftKey && document.activeElement === last) (e.preventDefault(), first.focus())
  }
  return (
    <div className="absolute inset-0 z-50 flex items-end justify-center bg-plum/60 p-4 sm:items-center" onClick={onClose}>
      <div
        ref={ref}
        tabIndex={-1}
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={onKeyDown}
        className="luna-rise max-h-full w-full max-w-sm overflow-y-auto rounded-card bg-athena p-5 shadow-float outline-none"
      >
        <h3 className="text-[16px]">{title}</h3>
        {children && <div className="mt-2 text-[14px] leading-relaxed text-slate">{children}</div>}
        <div className="mt-5 space-y-2">{actions}</div>
      </div>
    </div>
  )
}

/* ---------------- People & buddy ---------------- */
const PHOTO_AVATARS: Record<string, string> = { Priya: 'f7259.png' }

export function ProfileAvatar({ id, size = 40, className = '' }: { id: ProfileAvatarId; size?: number; className?: string }) {
  const av = PROFILE_AVATARS.find((a) => a.id === id) ?? PROFILE_AVATARS[0]
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-full border-[0.75px] border-line bg-champagne/40 ${className}`} style={{ width: size, height: size, padding: Math.max(2, Math.round(size * 0.08)) }}>
      <img src={asset(av.file)} alt={av.alt} width={512} height={512} className="h-full w-full object-contain" />
    </span>
  )
}

export function Avatar({ name, size = 40, me }: { name: string; size?: number; me?: boolean }) {
  const { selectedProfileAvatarId } = useStore()
  if (me) return <ProfileAvatar id={selectedProfileAvatarId} size={size} />
  const photo = PHOTO_AVATARS[name.split(' ')[0]]
  if (photo) return <img src={asset(photo)} alt="" aria-hidden width={size} height={size} className="shrink-0 rounded-full bg-athena object-cover" style={{ width: size, height: size }} />
  return (
    <div className="grid shrink-0 place-items-center rounded-full border-[0.75px] border-line bg-champagne font-bold text-midnight" style={{ width: size, height: size, fontSize: Math.max(11, size * 0.34) }}>
      {initials(name)}
    </div>
  )
}

/** Shared buddy mascot illustration in a soft circular container with contain scaling. */
export function BuddyMascot({ size = 40, className = '' }: { size?: number; className?: string }) {
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-full border-[0.75px] border-lavender/25 bg-athena ${className}`} style={{ width: size, height: size, padding: Math.max(2, Math.round(size * 0.08)) }}>
      <img src={asset('buddy-mascot.png')} alt="" aria-hidden width={1254} height={1254} className="h-full w-full object-contain" />
    </span>
  )
}

/** Buddy avatar container: reusable buddy mascot in a soft ring. */
export function BuddyAvatar({ size = 40 }: { size?: number }) {
  return <BuddyMascot size={size} />
}

/** The buddy character: buddy mascot in a large soft circle, with optional name. */
export function Buddy({ size = 120, label }: { size?: number; label?: string }) {
  return (
    <div className="flex flex-col items-center">
      <BuddyMascot size={size} />
      {label && <div className="mt-3 text-[18px] font-bold">{label}</div>}
    </div>
  )
}

/** Chat bubble. Buddy = rose with flower avatar; you = champagne with profile avatar. */
export function ChatBubble({ from, children, avatar = true, avatarClass = '' }: { from: 'buddy' | 'me'; children: ReactNode; avatar?: boolean; avatarClass?: string }) {
  const buddy = from === 'buddy'
  return (
    <div className={`flex items-end gap-2 ${buddy ? '' : 'flex-row-reverse'}`}>
      <div className={`w-8 shrink-0 ${avatarClass}`}>{avatar && (buddy ? <BuddyAvatar size={32} /> : <Avatar name="Me" me size={32} />)}</div>
      <div className={`max-w-[78%] px-3.5 py-2.5 text-[14px] leading-relaxed ${buddy ? 'rounded-card rounded-bl-none bg-rose-50' : 'rounded-card rounded-br-none bg-champagne'}`}>
        <span className="sr-only">{buddy ? 'Buddy: ' : 'You: '}</span>
        {children}
      </div>
    </div>
  )
}

/** Reusable digital buddy with name and speech bubble. */
export function BuddySays({ name, message, size = 150, compact }: { name: string; message: ReactNode; size?: number; compact?: boolean }) {
  if (compact)
    return (
      <div className="flex items-center gap-4 rounded-card bg-rose-50 p-5">
        <BuddyAvatar size={Math.min(size, 88)} />
        <div className="flex-1">
          <div className="text-[12px] font-bold tracking-wider text-slate uppercase">{name} says</div>
          <div className="t-message mt-1 text-[16px]">“{message}”</div>
        </div>
      </div>
    )
  return (
    <div className="flex flex-col items-center text-center">
      <div className="t-message relative rounded-card bg-rose-50 px-5 py-3 text-[16px]">
        “{message}”
        <span className="absolute -bottom-1.5 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rotate-45 bg-rose-50" />
      </div>
      <div className="mt-4">
        <Buddy size={size} />
      </div>
      <div className="mt-2 text-[18px] font-bold">{name}</div>
    </div>
  )
}

/* ---------------- Close friend letter ---------------- */
/** Envelope + note card from the "Close Friends Letters" component. The card grows with the message. */
export function Letter({ message, from, flower = 'purple', flowerSlot }: { message: string; from: string; flower?: FlowerColor; flowerSlot?: ReactNode }) {
  return (
    <div className="relative mx-auto w-[295px] max-w-full pb-[108px]">
      {/* Back envelope flap */}
      <div className="pointer-events-none absolute bottom-0 left-1/2 h-[280px] w-[295px] -translate-x-1/2" aria-hidden>
        <div className="absolute inset-[14.64%_12.54%_30.36%_12.2%]">
          <div className="absolute inset-[0.56%_1.36%]">
            <img alt="" className="block size-full max-w-none" src="/assets/e5a4d.png" />
          </div>
        </div>
      </div>

      {/* Note card */}
      <div className="relative z-10 mx-auto flex min-h-[172px] w-[62.71%] flex-col items-center rounded-card border-[0.5px] border-line bg-athena px-4 pt-4 pb-6 text-center">
        {flowerSlot ?? (
          <span className="grid size-[62px] place-items-center">
            <FlowerSprig color={flower} size={62} className="-rotate-90" />
          </span>
        )}
        <p className="t-message mt-3">{message}</p>
        <p className="mt-2 font-serif text-[11px]">~ {from.toLowerCase()}</p>
      </div>

      {/* Front envelope flaps */}
      <div className="pointer-events-none absolute bottom-0 left-1/2 z-20 h-[280px] w-[295px] -translate-x-1/2" aria-hidden>
        <div className="absolute inset-[35.71%_0_5.71%_46.1%] flex items-center justify-center" style={{ containerType: 'size' }}>
          <div className="h-[100cqw] w-[100cqh] flex-none -rotate-90">
            <div className="relative size-full">
              <div className="absolute top-[2.4%] right-[8.55%] bottom-1/4 left-[8.55%]">
                <img alt="" className="block size-full max-w-none" src="/assets/48293.png" />
              </div>
            </div>
          </div>
        </div>
        <div className="absolute inset-[35.71%_47.12%_5.71%_0] flex items-center justify-center" style={{ containerType: 'size' }}>
          <div className="h-[100cqw] w-[100cqh] flex-none -scale-x-100 rotate-90">
            <div className="relative size-full">
              <div className="absolute top-[2.38%] right-[8.59%] bottom-1/4 left-[8.59%]">
                <img alt="" className="block size-full max-w-none" src="/assets/dae25.png" />
              </div>
            </div>
          </div>
        </div>
        <div className="absolute inset-[57.86%_4.75%_0_4.75%]">
          <div className="absolute top-[0.88%] right-[9.62%] bottom-1/4 left-[9.62%]">
            <img alt="" className="block size-full max-w-none" src="/assets/377b0.png" />
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------------- Care pouch illustration ---------------- */
/** Polished illustration of the physical period-care keychain pouch with optional NFC / QR callouts. */
export function Pouch({ size = 260, labels = false, highlight }: { size?: number; labels?: boolean; highlight?: 'NFC' | 'QR' | null }) {
  const hi = (k: 'NFC' | 'QR') => highlight === k
  return (
    <svg width={size} height={(size * (labels ? 300 : 252)) / 330} viewBox={`0 0 330 ${labels ? 300 : 252}`} role="img" aria-label="Care pouch: zipper opening, keyring, space for essentials, NFC tag and QR label" fontFamily="Quicksand, sans-serif">
      <ellipse cx="150" cy="238" rx="96" ry="9" fill="#230021" opacity="0.1" />
      {/* keyring + clasp */}
      <circle cx="150" cy="26" r="17" fill="none" stroke="#727272" strokeWidth="3" />
      <rect x="140" y="40" width="20" height="22" rx="5" fill="#cacfd0" stroke="#5c5e5f" strokeWidth="2" />
      {/* pouch body */}
      <rect x="52" y="74" width="196" height="150" rx="26" fill="#82007c" />
      <rect x="52" y="74" width="196" height="46" rx="26" fill="#4c0049" opacity="0.35" />
      <rect x="60" y="82" width="180" height="134" rx="20" fill="none" stroke="#ff85f6" strokeWidth="1.4" strokeDasharray="3 4" opacity="0.7" />
      {/* zipper */}
      <path d="M70 104 H230" stroke="#f7e7ce" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 3" />
      <rect x="66" y="96" width="18" height="16" rx="5" fill="#f7e7ce" stroke="#dfbd78" strokeWidth="1.5" />
      {/* essentials peeking over the zipper */}
      <g fill="#fbe2cf" stroke="#c88c3c" strokeWidth="1.2" opacity="0.95">
        <rect x="132" y="120" width="26" height="14" rx="4" />
        <rect x="164" y="124" width="22" height="12" rx="6" />
      </g>
      {/* Luna mark */}
      <circle cx="213" cy="142" r="16" fill="#f7e7ce" />
      <image href={asset('654ba.svg')} x="201" y="130" width="24" height="24" />
      {/* NFC zone */}
      <circle cx="106" cy="188" r={hi('NFC') ? 27 : 24} fill={hi('NFC') ? '#1eb8c8' : '#158f9c'} />
      <circle cx="106" cy="188" r={hi('NFC') ? 33 : 30} fill="none" stroke="#28e3f6" strokeWidth="2" strokeDasharray="4 4" opacity={hi('NFC') ? 1 : 0.6} />
      <text x="106" y="192" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fffdfd">
        NFC
      </text>
      {/* QR label */}
      <rect x="170" y="160" width="58" height="48" rx="6" fill={hi('QR') ? '#ffecee' : '#fffdfd'} stroke={hi('QR') ? '#f7e7ce' : '#fffdfd'} strokeWidth="2" />
      {[0, 1, 2, 3].map((r) =>
        [0, 1, 2, 3, 4].map((c) => ((r * 3 + c * 5) % 3 !== 0 || (r === 0 && c === 0) ? <rect key={`${r}${c}`} x={176 + c * 9} y={166 + r * 9} width="7" height="7" rx="1" fill="#230021" /> : null)),
      )}
      {labels && (
        <g fontSize="12" fontWeight="600" fill="#3b3d3d">
          <path d="M84 107 L40 84" stroke="#727272" strokeWidth="1.2" />
          <circle cx="40" cy="84" r="2.5" fill="#727272" />
          <text x="4" y="76">Zipper</text>
          <path d="M168 32 L206 28" stroke="#727272" strokeWidth="1.2" />
          <circle cx="206" cy="28" r="2.5" fill="#727272" />
          <text x="212" y="32">Keyring</text>
          <path d="M186 124 L250 114" stroke="#727272" strokeWidth="1.2" />
          <circle cx="250" cy="114" r="2.5" fill="#727272" />
          <text x="254" y="110">Space for</text>
          <text x="254" y="124">essentials</text>
          <path d="M96 214 L70 256" stroke="#727272" strokeWidth="1.2" />
          <circle cx="70" cy="256" r="2.5" fill="#727272" />
          <text x="8" y="274">NFC tag · behind fabric</text>
          <path d="M214 208 L232 256" stroke="#727272" strokeWidth="1.2" />
          <circle cx="232" cy="256" r="2.5" fill="#727272" />
          <text x="326" y="274" textAnchor="end">QR label · outside</text>
        </g>
      )}
    </svg>
  )
}
