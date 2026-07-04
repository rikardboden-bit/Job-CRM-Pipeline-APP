import { ReactNode, useId, useState } from 'react'
import { kr } from '../lib/format'

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`card p-4 sm:p-5 ${className}`}>{children}</div>
}

export function SectionTitle({ children, sub }: { children: ReactNode; sub?: string }) {
  return (
    <div className="mb-3">
      <h2 className="text-base font-semibold tracking-tight">{children}</h2>
      {sub && <p className="mt-0.5 text-sm text-[var(--ink-2)]">{sub}</p>}
    </div>
  )
}

export function Hjalp({ text }: { text: string }) {
  const [open, setOpen] = useState(false)
  return (
    <span className="relative inline-block align-middle">
      <button
        type="button"
        aria-label="Förklaring"
        onClick={() => setOpen((o) => !o)}
        onBlur={() => setOpen(false)}
        className="ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full border border-[var(--baseline)] text-[10px] leading-none text-[var(--ink-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
      >
        ?
      </button>
      {open && (
        <span className="absolute left-1/2 z-20 mt-1 w-56 -translate-x-1/2 rounded-lg border border-[var(--border)] bg-white p-2 text-xs font-normal text-[var(--ink-2)] shadow-lg">
          {text}
        </span>
      )}
    </span>
  )
}

interface FieldProps {
  label: string
  value: number
  onChange: (v: number) => void
  suffix?: string
  step?: number
  min?: number
  max?: number
  hjalp?: string
}

export function NumberField({ label, value, onChange, suffix = 'kr', step = 100, min = 0, max, hjalp }: FieldProps) {
  const id = useId()
  return (
    <label htmlFor={id} className="block">
      <span className="mb-1 flex items-center text-xs font-medium text-[var(--ink-2)]">
        {label}
        {hjalp && <Hjalp text={hjalp} />}
      </span>
      <span className="flex items-center rounded-lg border border-[var(--baseline)] bg-white focus-within:border-[var(--accent)] focus-within:ring-2 focus-within:ring-[var(--accent)]/20">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          className="w-full min-w-0 rounded-lg bg-transparent px-2.5 py-1.5 text-sm tabular outline-none"
          value={Number.isFinite(value) ? value : 0}
          step={step}
          min={min}
          max={max}
          onChange={(e) => onChange(e.target.value === '' ? 0 : Number(e.target.value))}
        />
        <span className="shrink-0 pr-2.5 text-xs text-[var(--ink-muted)]">{suffix}</span>
      </span>
    </label>
  )
}

interface SliderProps extends FieldProps {
  format?: (v: number) => string
}

export function SliderField({ label, value, onChange, min = 0, max = 100, step = 1, format, hjalp }: SliderProps) {
  const id = useId()
  const visning = format ? format(value) : `${value}`
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="flex items-center text-xs font-medium text-[var(--ink-2)]">
          {label}
          {hjalp && <Hjalp text={hjalp} />}
        </label>
        <span className="text-sm font-semibold tabular">{visning}</span>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  )
}

export function Toggle({ label, checked, onChange, hjalp }: { label: string; checked: boolean; onChange: (v: boolean) => void; hjalp?: string }) {
  return (
    <div className="flex w-full items-center justify-between gap-3 py-1">
      <span className="flex items-center text-xs font-medium text-[var(--ink-2)]">
        {label}
        {hjalp && <Hjalp text={hjalp} />}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${checked ? 'bg-[var(--accent)]' : 'bg-[var(--baseline)]'}`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${checked ? 'left-[18px]' : 'left-0.5'}`}
        />
      </button>
    </div>
  )
}

export function Kpi({
  rubrik,
  varde,
  fotnot,
  fardg,
}: {
  rubrik: string
  varde: string
  fotnot?: string
  fardg?: 'pos' | 'neg' | 'neutral'
}) {
  const fg = fardg === 'pos' ? 'text-[var(--pos-text)]' : fardg === 'neg' ? 'text-[var(--neg)]' : ''
  return (
    <Card className="flex flex-col gap-0.5">
      <span className="text-xs text-[var(--ink-2)]">{rubrik}</span>
      <span className={`text-xl font-semibold tracking-tight sm:text-2xl ${fg}`}>{varde}</span>
      {fotnot && <span className="text-xs text-[var(--ink-muted)]">{fotnot}</span>}
    </Card>
  )
}

/** Rad i en transparent beräkningstabell. */
export function Rad({
  namn,
  varde,
  typ = 'normal',
}: {
  namn: ReactNode
  varde: number
  typ?: 'normal' | 'summa' | 'avdrag' | 'delsumma'
}) {
  const stil =
    typ === 'summa'
      ? 'border-t border-[var(--baseline)] pt-1.5 font-semibold'
      : typ === 'delsumma'
        ? 'border-t border-[var(--grid)] pt-1.5 font-medium'
        : ''
  return (
    <div className={`flex items-baseline justify-between gap-3 py-0.5 text-sm ${stil}`}>
      <span className={typ === 'avdrag' ? 'text-[var(--ink-2)]' : ''}>{namn}</span>
      <span className="shrink-0 tabular">
        {typ === 'avdrag' && varde > 0 ? `−${kr(varde)}` : kr(varde)}
      </span>
    </div>
  )
}

export function Varning({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-[#eda100]/40 bg-[#eda100]/8 px-3 py-2 text-xs leading-relaxed text-[var(--ink-2)]">
      <span aria-hidden className="mr-1">⚠️</span>
      {children}
    </div>
  )
}
