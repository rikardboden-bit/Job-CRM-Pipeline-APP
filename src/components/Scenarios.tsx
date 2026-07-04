import { useMemo } from 'react'
import { Inputs, REK_TEXT, SCENARIER, jamfor, rekommendation, skalatInkop } from '../lib/model'
import { kr, krSigned, kompakt } from '../lib/format'
import { Card, SectionTitle } from './ui'

const REK_STIL: Record<string, string> = {
  privat: 'bg-[var(--grid)] text-[var(--ink-2)]',
  intressant: 'bg-[#eda100]/15 text-[#8a5d00]',
  ab: 'bg-[#0ca30c]/12 text-[var(--pos-text)]',
}

export function Scenarios({ inputs, patch }: { inputs: Inputs; patch: (p: Partial<Inputs>) => void }) {
  const rader = useMemo(
    () =>
      SCENARIER.map((s) => {
        const j = jamfor(inputs, s.intakter)
        const rek = rekommendation(j.fordelTotal, j.ab.adminExkl)
        return { ...s, j, rek }
      }),
    [inputs],
  )

  return (
    <div className="grid gap-4">
      <Card>
        <SectionTitle sub="Fem nivåer av samma verksamhet – kostnadsstrukturen och uttagsstrategin följer dina inställningar. Klicka på en rad för att använda nivån i hela appen.">
          Färdiga scenarier
        </SectionTitle>
        <div className="-mx-4 overflow-x-auto px-4 sm:-mx-5 sm:px-5">
          <table className="w-full min-w-[760px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-[var(--baseline)] text-left text-xs text-[var(--ink-muted)]">
                <th className="py-2 pr-3 font-medium">Scenario</th>
                <th className="py-2 pr-3 text-right font-medium">Intäkter/år</th>
                <th className="py-2 pr-3 text-right font-medium">Privat netto</th>
                <th className="py-2 pr-3 text-right font-medium">AB netto*</th>
                <th className="py-2 pr-3 text-right font-medium">Skillnad</th>
                <th className="py-2 pr-3 text-right font-medium">Skatteeffekt</th>
                <th className="py-2 pr-3 text-right font-medium">Momseffekt</th>
                <th className="py-2 pr-3 text-right font-medium">Admin</th>
                <th className="py-2 font-medium">Rekommendation</th>
              </tr>
            </thead>
            <tbody>
              {rader.map((r) => {
                const aktiv = Math.abs(inputs.arsintakter - r.intakter) < 500
                const skatteeffekt =
                  r.j.privat.skattTotalt - (r.j.ab.bolagsskatt + r.j.ab.utdelningsskatt + r.j.ab.arbetsgivaravgifter)
                return (
                  <tr
                    key={r.namn}
                    onClick={() => patch({ arsintakter: r.intakter, inkopPerAr: skalatInkop(inputs, r.intakter) })}
                    className={`cursor-pointer border-b border-[var(--grid)] transition-colors hover:bg-[var(--page)] ${aktiv ? 'bg-[var(--accent)]/5' : ''}`}
                  >
                    <td className="py-2.5 pr-3">
                      <div className="font-medium">{r.namn}</div>
                      <div className="text-xs text-[var(--ink-muted)]">{r.beskrivning}</div>
                    </td>
                    <td className="py-2.5 pr-3 text-right tabular">{kompakt(r.intakter)}</td>
                    <td className="py-2.5 pr-3 text-right tabular">{kr(r.j.privat.netto)}</td>
                    <td className="py-2.5 pr-3 text-right tabular">
                      {kr(r.j.ab.nettoPrivat)}
                      {r.j.ab.kvarIBolaget > 0 && (
                        <div className="text-xs text-[var(--ink-muted)]">+{kompakt(r.j.ab.kvarIBolaget)} i bolaget</div>
                      )}
                    </td>
                    <td
                      className={`py-2.5 pr-3 text-right font-semibold tabular ${r.j.fordelTotal >= 0 ? 'text-[var(--pos-text)]' : 'text-[var(--neg)]'}`}
                    >
                      {krSigned(r.j.fordelTotal)}
                    </td>
                    <td className="py-2.5 pr-3 text-right tabular">{krSigned(skatteeffekt)}</td>
                    <td className="py-2.5 pr-3 text-right tabular">{krSigned(r.j.ab.momsfordel - r.j.ab.utgaendeMoms)}</td>
                    <td className="py-2.5 pr-3 text-right tabular">−{kompakt(r.j.ab.adminExkl)}</td>
                    <td className="py-2.5">
                      <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium ${REK_STIL[r.rek]}`}>
                        {REK_TEXT[r.rek]}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-[var(--ink-muted)]">
          * AB netto = vad du får ut privat via lön + utdelning. Skillnaden räknas på totalt värde där kvarhållen vinst värderas efter
          latent utdelningsskatt (20 %). Skatteeffekt = privat skatt minus AB:s skatter/avgifter. Momseffekt = momsavdrag minus utgående
          moms. Inköpen skalas proportionellt med intäktsnivån.
        </p>
      </Card>
    </div>
  )
}
