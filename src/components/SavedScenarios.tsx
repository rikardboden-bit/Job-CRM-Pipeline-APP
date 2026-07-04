import { useState } from 'react'
import { Inputs, jamfor } from '../lib/model'
import { SparatScenario, lasSparade, sparaScenario, taBortScenario } from '../lib/storage'
import { kompakt, krSigned } from '../lib/format'
import { Card, SectionTitle } from './ui'

export function SavedScenarios({ inputs, ladda }: { inputs: Inputs; ladda: (i: Inputs) => void }) {
  const [lista, setLista] = useState<SparatScenario[]>(lasSparade)
  const [namn, setNamn] = useState('')

  return (
    <Card>
      <SectionTitle sub="Spara nuvarande antaganden och växla mellan olika upplägg">Sparade scenarier</SectionTitle>
      <form
        className="mb-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          const n = namn.trim() || `Scenario ${lista.length + 1}`
          setLista(sparaScenario(n, inputs))
          setNamn('')
        }}
      >
        <input
          type="text"
          value={namn}
          onChange={(e) => setNamn(e.target.value)}
          placeholder="Namn, t.ex. ”300k med hög återinvestering”"
          className="w-full rounded-lg border border-[var(--baseline)] bg-white px-2.5 py-1.5 text-sm outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20"
        />
        <button type="submit" className="shrink-0 rounded-lg bg-[var(--accent)] px-3.5 py-1.5 text-sm font-medium text-white hover:opacity-90">
          Spara
        </button>
      </form>
      {lista.length === 0 ? (
        <p className="text-sm text-[var(--ink-muted)]">Inga sparade scenarier ännu.</p>
      ) : (
        <ul className="grid gap-1.5">
          {lista.map((s) => {
            const j = jamfor(s.inputs)
            return (
              <li key={s.id} className="flex items-center gap-3 rounded-xl border border-[var(--grid)] px-3 py-2 text-sm">
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">{s.namn}</div>
                  <div className="text-xs text-[var(--ink-muted)]">
                    {s.skapad} · {kompakt(s.inputs.arsintakter)}/år · fördel AB{' '}
                    <span className={j.fordelTotal >= 0 ? 'text-[var(--pos-text)]' : 'text-[var(--neg)]'}>{krSigned(j.fordelTotal)}</span>
                  </div>
                </div>
                <button className="shrink-0 text-xs font-medium text-[var(--accent)] hover:underline" onClick={() => ladda(s.inputs)}>
                  Ladda
                </button>
                <button
                  className="shrink-0 text-xs text-[var(--ink-muted)] hover:text-[var(--neg)]"
                  aria-label={`Ta bort ${s.namn}`}
                  onClick={() => setLista(taBortScenario(s.id))}
                >
                  ✕
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
