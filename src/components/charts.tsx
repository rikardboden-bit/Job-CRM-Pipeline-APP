import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { FormogenhetPunkt, KurvPunkt, Drivkraft } from '../lib/model'
import { kompakt, kr } from '../lib/format'

const FARG = {
  ab: 'var(--series-ab)',
  privat: 'var(--series-privat)',
  pos: '#2a78d6',
  neg: '#d03b3b',
  grid: 'var(--grid)',
  axel: 'var(--ink-muted)',
}

const AXELSTIL = { fontSize: 11, fill: '#898781' }

function TooltipRuta({ active, payload, label, rubrik }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-xs shadow-lg">
      <div className="mb-1 font-medium">{rubrik ? rubrik(label) : label}</div>
      {payload.map((p: any) => (
        <div key={p.dataKey} className="flex items-center gap-2 py-0.5">
          <span className="h-2 w-2 rounded-full" style={{ background: p.stroke || p.fill }} />
          <span className="text-[var(--ink-2)]">{p.name}:</span>
          <span className="ml-auto pl-3 font-semibold tabular">{kr(p.value)}</span>
        </div>
      ))}
    </div>
  )
}

/** Netto privat vs AB över intäktsnivåer, med break-even-markering. */
export function NettoKurva({ data, breakEven, nuvarande }: { data: KurvPunkt[]; breakEven: number | null; nuvarande: number }) {
  const bePunkt = breakEven !== null ? data.find((d) => d.intakter >= breakEven) : undefined
  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data} margin={{ top: 10, right: 12, bottom: 0, left: 4 }}>
        <CartesianGrid stroke={FARG.grid} strokeWidth={1} vertical={false} />
        <XAxis
          dataKey="intakter"
          tickFormatter={kompakt}
          tick={AXELSTIL}
          stroke="var(--baseline)"
          tickLine={false}
        />
        <YAxis tickFormatter={kompakt} tick={AXELSTIL} stroke="transparent" tickLine={false} width={44} />
        <Tooltip content={<TooltipRuta rubrik={(v: number) => `Årsintäkter ${kr(v)}`} />} />
        <Legend wrapperStyle={{ fontSize: 12 }} iconType="plainline" />
        <ReferenceLine x={nuvarande} stroke="var(--baseline)" strokeDasharray="4 4" label={{ value: 'Din nivå', fontSize: 10, fill: '#898781', position: 'insideTopLeft' }} />
        <Line type="monotone" dataKey="privatNetto" name="Privat netto" stroke={FARG.privat} strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="abNettoInklKvar" name="AB totalt (inkl. kvar i bolaget)" stroke={FARG.ab} strokeWidth={2} dot={false} />
        <Line
          type="monotone"
          dataKey="abNetto"
          name="AB enbart privat uttag"
          stroke={FARG.ab}
          strokeWidth={1.5}
          strokeDasharray="5 4"
          dot={false}
        />
        {bePunkt && (
          <ReferenceDot
            x={bePunkt.intakter}
            y={bePunkt.abNettoInklKvar}
            r={5}
            fill="#fff"
            stroke={FARG.ab}
            strokeWidth={2}
            label={{ value: `Break-even ${kompakt(bePunkt.intakter)}`, fontSize: 11, fill: '#0b0b0b', position: 'top' }}
          />
        )}
      </LineChart>
    </ResponsiveContainer>
  )
}

/** AB-fördel (totalt) som divergande yta runt nollan. */
export function FordelKurva({ data, nuvarande }: { data: KurvPunkt[]; nuvarande: number }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data.filter((_, i) => i % 2 === 0)} margin={{ top: 10, right: 12, bottom: 0, left: 4 }} barCategoryGap={2}>
        <CartesianGrid stroke={FARG.grid} strokeWidth={1} vertical={false} />
        <XAxis dataKey="intakter" tickFormatter={kompakt} tick={AXELSTIL} stroke="var(--baseline)" tickLine={false} />
        <YAxis tickFormatter={kompakt} tick={AXELSTIL} stroke="transparent" tickLine={false} width={44} />
        <Tooltip content={<TooltipRuta rubrik={(v: number) => `Årsintäkter ${kr(v)}`} />} cursor={{ fill: 'rgba(11,11,11,0.04)' }} />
        <ReferenceLine y={0} stroke="var(--baseline)" />
        <ReferenceLine x={nuvarande} stroke="var(--baseline)" strokeDasharray="4 4" />
        <Bar dataKey="fordel" name="Fördel AB vs privat" radius={[3, 3, 0, 0]}>
          {data
            .filter((_, i) => i % 2 === 0)
            .map((d) => (
              <Cell key={d.intakter} fill={d.fordel >= 0 ? FARG.pos : FARG.neg} />
            ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

/** Ackumulerad förmögenhet efter 1/3/5 år. */
export function FormogenhetDiagram({ data }: { data: FormogenhetPunkt[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 20, right: 12, bottom: 0, left: 4 }} barGap={2} barCategoryGap="28%">
        <CartesianGrid stroke={FARG.grid} strokeWidth={1} vertical={false} />
        <XAxis dataKey="ar" tickFormatter={(v) => `År ${v}`} tick={AXELSTIL} stroke="var(--baseline)" tickLine={false} />
        <YAxis tickFormatter={kompakt} tick={AXELSTIL} stroke="transparent" tickLine={false} width={44} />
        <Tooltip content={<TooltipRuta rubrik={(v: number) => `Efter ${v} år`} />} cursor={{ fill: 'rgba(11,11,11,0.04)' }} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="privat" name="Privat" fill={FARG.privat} radius={[4, 4, 0, 0]} maxBarSize={48} />
        <Bar dataKey="ab" name="Aktiebolag" fill={FARG.ab} radius={[4, 4, 0, 0]} maxBarSize={48} />
      </BarChart>
    </ResponsiveContainer>
  )
}

/** Tornado: vilka antaganden driver AB-fördelen mest. */
export function DrivkraftDiagram({ data }: { data: Drivkraft[] }) {
  return (
    <ResponsiveContainer width="100%" height={data.length * 42 + 30}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 12, bottom: 0, left: 8 }}>
        <CartesianGrid stroke={FARG.grid} strokeWidth={1} horizontal={false} />
        <XAxis type="number" tickFormatter={kompakt} tick={AXELSTIL} stroke="var(--baseline)" tickLine={false} />
        <YAxis type="category" dataKey="namn" width={170} tick={{ ...AXELSTIL, fill: '#52514e' }} stroke="transparent" tickLine={false} />
        <Tooltip content={<TooltipRuta />} cursor={{ fill: 'rgba(11,11,11,0.04)' }} />
        <ReferenceLine x={0} stroke="var(--baseline)" />
        <Bar dataKey="effekt" name="Effekt på AB-fördelen" radius={3} maxBarSize={16}>
          {data.map((d) => (
            <Cell key={d.namn} fill={d.effekt >= 0 ? FARG.pos : FARG.neg} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
