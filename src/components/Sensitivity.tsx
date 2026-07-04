import { useMemo } from 'react'
import { Inputs, breakEven, drivkrafter, formogenhet, jamfor, marginalskatt, nettokurva, skalatInkop } from '../lib/model'
import { kompakt, pct } from '../lib/format'
import { Card, Kpi, SectionTitle, SliderField, Toggle } from './ui'
import { DrivkraftDiagram, FordelKurva, FormogenhetDiagram } from './charts'

export function Sensitivity({ inputs, patch }: { inputs: Inputs; patch: (p: Partial<Inputs>) => void }) {
  const j = useMemo(() => jamfor(inputs), [inputs])
  const kurva = useMemo(() => nettokurva(inputs), [inputs])
  const be = useMemo(() => breakEven(inputs), [inputs])
  const formog = useMemo(() => formogenhet(inputs), [inputs])
  const drivs = useMemo(() => drivkrafter(inputs), [inputs])

  const adminTotal = inputs.bokforing + inputs.bank + inputs.bolagskostnader
  const setAdmin = (nyTotal: number) => {
    const f = adminTotal > 0 ? nyTotal / adminTotal : 0
    patch(
      adminTotal > 0
        ? { bokforing: Math.round(inputs.bokforing * f), bank: Math.round(inputs.bank * f), bolagskostnader: Math.round(inputs.bolagskostnader * f) }
        : { bokforing: nyTotal },
    )
  }
  const setPrylar = (antal: number, perPryl: number) =>
    patch({ antalPrylar: antal, intaktPerPryl: perPryl, arsintakter: Math.round(antal * perPryl) })

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
        <Card className="h-fit">
          <SectionTitle sub="Dra i reglagen – alla siffror och grafer uppdateras direkt">Antaganden</SectionTitle>
          <div className="grid gap-4">
            <SliderField
              label="Uthyrningsintäkter"
              value={inputs.arsintakter}
              onChange={(v) => patch({ arsintakter: v })}
              min={0}
              max={600000}
              step={5000}
              format={(v) => `${kompakt(v)}/år`}
            />
            <SliderField
              label="Inköp av prylar per år"
              value={inputs.inkopPerAr}
              onChange={(v) => patch({ inkopPerAr: v })}
              min={0}
              max={200000}
              step={2500}
              format={(v) => `${kompakt(v)}/år`}
            />
            <SliderField
              label="Administrationskostnad (AB)"
              value={adminTotal}
              onChange={setAdmin}
              min={0}
              max={40000}
              step={500}
              format={(v) => `${kompakt(v)}/år`}
            />
            <SliderField
              label="Marginalskatt på extra inkomst"
              value={Math.round(marginalskatt(inputs))}
              onChange={(v) => patch({ marginalOverride: v })}
              min={30}
              max={60}
              format={(v) => pct(v)}
            />
            <SliderField
              label="Andel av vinsten som utdelning"
              value={inputs.utdelningsandel}
              onChange={(v) => patch({ utdelningsandel: v })}
              min={0}
              max={100}
              step={5}
              format={(v) => pct(v)}
            />
            <SliderField
              label="Andel som återinvesteras/behålls"
              value={100 - inputs.utdelningsandel}
              onChange={(v) => patch({ utdelningsandel: 100 - v })}
              min={0}
              max={100}
              step={5}
              format={(v) => pct(v)}
            />
            <Toggle label="Momsregistrerat AB" checked={inputs.momspliktig} onChange={(v) => patch({ momspliktig: v })} />
            <div className="border-t border-[var(--grid)] pt-3">
              <p className="mb-3 text-xs text-[var(--ink-muted)]">Eller styr intäkterna via prylparken:</p>
              <div className="grid gap-4">
                <SliderField
                  label="Antal prylar"
                  value={inputs.antalPrylar}
                  onChange={(v) => setPrylar(v, inputs.intaktPerPryl)}
                  min={1}
                  max={100}
                  format={(v) => `${v} st`}
                />
                <SliderField
                  label="Genomsnittlig intäkt per pryl"
                  value={inputs.intaktPerPryl}
                  onChange={(v) => setPrylar(inputs.antalPrylar, v)}
                  min={0}
                  max={20000}
                  step={200}
                  format={(v) => `${kompakt(v)}/år`}
                />
              </div>
            </div>
          </div>
        </Card>

        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Kpi
              rubrik="Fördel AB just nu"
              varde={kompakt(j.fordelTotal)}
              fotnot="kr/år, totalt värde"
              fardg={j.fordelTotal >= 0 ? 'pos' : 'neg'}
            />
            <Kpi rubrik="Break-even" varde={be !== null ? `≈ ${kompakt(be)}` : 'nås ej'} fotnot="intäkter kr/år" />
            <Kpi
              rubrik="Kassaflöde privat"
              varde={kompakt(j.privat.netto + j.privat.avskrivning - skalatInkop(inputs, inputs.arsintakter))}
              fotnot="netto efter skatt minus inköp"
            />
            <Kpi
              rubrik="Kassaflöde i bolaget"
              varde={kompakt(j.ab.kassaflodeBolag)}
              fotnot="efter inköp och utdelning"
              fardg={j.ab.kassaflodeBolag >= 0 ? 'neutral' : 'neg'}
            />
          </div>

          <Card>
            <SectionTitle sub="Staplar över noll = AB ger mer totalt värde än privat vid den intäktsnivån">
              Nettofördel AB vs privat & break-even
            </SectionTitle>
            <FordelKurva data={kurva} nuvarande={inputs.arsintakter} />
          </Card>

          <Card>
            <SectionTitle sub="Privat netto sparas – i AB-fallet ingår även kapital som byggs upp i bolaget (efter latent utdelningsskatt) samt prylarnas restvärde">
              Ackumulerad förmögenhet efter 1, 3 och 5 år
            </SectionTitle>
            <FormogenhetDiagram data={formog} />
          </Card>

          <Card>
            <SectionTitle sub="Så mycket ändras AB-fördelen (kr/år) när ett antagande ändras – störst effekt överst">
              Vilka antaganden driver resultatet?
            </SectionTitle>
            <DrivkraftDiagram data={drivs} />
          </Card>
        </div>
      </div>
    </div>
  )
}
