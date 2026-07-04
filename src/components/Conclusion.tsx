import { useMemo } from 'react'
import { Inputs, RATES, breakEven, jamfor, marginalskatt, maxAdminForBreakEven } from '../lib/model'
import { insikter, fordelskallor } from '../lib/insights'
import { kompakt, kr, krSigned, pct } from '../lib/format'
import { Card, SectionTitle, Varning } from './ui'

const IKON = { positiv: '✅', negativ: '⛔', neutral: '💡' } as const

export function Conclusion({ inputs }: { inputs: Inputs }) {
  const j = useMemo(() => jamfor(inputs), [inputs])
  const alla = useMemo(() => insikter(inputs), [inputs])
  const kallor = useMemo(() => fordelskallor(j), [j])
  const be = useMemo(() => breakEven(inputs), [inputs])
  const maxAdmin = useMemo(() => maxAdminForBreakEven(inputs), [inputs])
  const marg = marginalskatt(inputs)

  // Bästa uttagsväg för en extra vinstkrona
  const lonNetto = (1 - marg / 100) / (1 + RATES.arbetsgivaravgift)
  const utdNetto = (1 - RATES.bolagsskatt) * (1 - RATES.utdelningsskatt)
  const behallNetto = 1 - RATES.bolagsskatt
  const vagar = [
    { namn: 'Lön från AB', netto: lonNetto, kommentar: 'marginalskatt + arbetsgivaravgifter' },
    { namn: 'Utdelning (inom gränsbeloppet)', netto: utdNetto, kommentar: 'bolagsskatt 20,6 % + utdelningsskatt 20 %' },
    { namn: 'Behålla i bolaget', netto: behallNetto, kommentar: 'bara bolagsskatt nu – utdelningsskatt senare' },
  ].sort((a, b) => b.netto - a.netto)

  return (
    <div className="grid gap-4">
      <Card>
        <SectionTitle sub="Regelbaserad tolkning av just dina siffror, på enkel svenska">🤖 AI-insikt</SectionTitle>
        <ul className="grid gap-2.5">
          {alla.map((i, n) => (
            <li key={n} className="flex gap-2.5 text-sm leading-relaxed">
              <span aria-hidden className="mt-0.5 shrink-0">{IKON[i.typ]}</span>
              <span>{i.text}</span>
            </li>
          ))}
        </ul>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle sub="Var kommer AB-fördelen (eller nackdelen) ifrån?">Fördelens beståndsdelar</SectionTitle>
          <div className="grid gap-1.5">
            {kallor.map((k) => (
              <div key={k.namn} className="flex items-baseline justify-between gap-3 text-sm">
                <span className="text-[var(--ink-2)]">{k.namn}</span>
                <span className={`shrink-0 font-medium tabular ${k.varde >= 0 ? 'text-[var(--pos-text)]' : 'text-[var(--neg)]'}`}>
                  {krSigned(k.varde)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-3 border-t border-[var(--baseline)] pt-2">
            <div className="flex items-baseline justify-between text-sm font-semibold">
              <span>Total fördel AB vs privat</span>
              <span className={`tabular ${j.fordelTotal >= 0 ? 'text-[var(--pos-text)]' : 'text-[var(--neg)]'}`}>
                {krSigned(j.fordelTotal)}
              </span>
            </div>
          </div>
          <p className="mt-2 text-xs text-[var(--ink-muted)]">
            Posterna är illustrativa delkomponenter och summerar inte exakt – hela beräkningen finns under Översikt.
          </p>
        </Card>

        <Card>
          <SectionTitle sub="Vad blir kvar av en extra vinstkrona i bolaget, beroende på uttagsväg?">Lön, utdelning eller behålla?</SectionTitle>
          <div className="grid gap-2">
            {vagar.map((v, i) => (
              <div key={v.namn} className={`rounded-xl border px-3 py-2.5 ${i === 0 ? 'border-[var(--accent)]/50 bg-[var(--accent)]/5' : 'border-[var(--grid)]'}`}>
                <div className="flex items-baseline justify-between text-sm">
                  <span className="font-medium">
                    {i === 0 && '🏆 '}
                    {v.namn}
                  </span>
                  <span className="font-semibold tabular">{pct(v.netto * 100)} kvar</span>
                </div>
                <div className="text-xs text-[var(--ink-muted)]">{v.kommentar}</div>
              </div>
            ))}
          </div>
          <div className="mt-3 grid gap-1 text-sm">
            <div className="flex justify-between">
              <span className="text-[var(--ink-2)]">AB börjar löna sig vid</span>
              <span className="font-medium tabular">{be !== null ? `≈ ${kompakt(be)}/år` : 'nås ej ≤ 1 mkr'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--ink-2)]">Admin som äter upp hela fördelen</span>
              <span className="font-medium tabular">{maxAdmin !== null ? `≈ ${kompakt(maxAdmin)}/år` : `redan över (${kr(j.ab.adminExkl)})`}</span>
            </div>
          </div>
        </Card>
      </div>

      <Varning>
        Detta är en simuleringsmodell – inte juridisk rådgivning eller skatterådgivning. Modellen förenklar bl.a. 3:12-reglerna,
        jobbskatteavdrag, egenavgifternas exakta beräkning och gränsdragningen hobby/näringsverksamhet. Kontrollera med
        redovisningskonsult eller Skatteverket innan beslut.
      </Varning>
    </div>
  )
}
