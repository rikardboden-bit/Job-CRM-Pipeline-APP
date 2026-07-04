import { Inputs } from '../lib/model'
import { kr } from '../lib/format'
import { Card, NumberField, SectionTitle, Toggle, Varning } from './ui'

export function RentalForm({ inputs, patch }: { inputs: Inputs; patch: (p: Partial<Inputs>) => void }) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card>
        <SectionTitle sub="Intäkter från Hygglo och liknande plattformar">Intäkter</SectionTitle>
        <div className="grid gap-3">
          <NumberField
            label="Årliga uthyrningsintäkter (inkl. moms)"
            value={inputs.arsintakter}
            onChange={(v) => patch({ arsintakter: v })}
            suffix="kr/år"
            step={1000}
          />
          <NumberField
            label="Motsvarar per månad"
            value={Math.round(inputs.arsintakter / 12)}
            onChange={(v) => patch({ arsintakter: v * 12 })}
            suffix="kr/mån"
            step={100}
            hjalp="Samma sak som årsintäkten – ändra det som känns naturligast."
          />
          <NumberField
            label="Plattformsavgift/provision"
            value={inputs.plattformsavgift}
            onChange={(v) => patch({ plattformsavgift: v })}
            suffix="%"
            step={1}
            max={50}
            hjalp="Hygglo tar normalt runt 20 % i provision."
          />
          <NumberField
            label="Övriga rörliga kostnader"
            value={inputs.ovrigaRorliga}
            onChange={(v) => patch({ ovrigaRorliga: v })}
            suffix="% av intäkt"
            step={1}
            max={50}
          />
        </div>
      </Card>

      <Card>
        <SectionTitle sub="Kostnader oavsett bolagsform (kr per år)">Driftskostnader</SectionTitle>
        <div className="grid grid-cols-2 gap-3">
          <NumberField label="Reparationer" value={inputs.reparationer} onChange={(v) => patch({ reparationer: v })} />
          <NumberField label="Förvaring" value={inputs.forvaring} onChange={(v) => patch({ forvaring: v })} />
          <NumberField label="Transport" value={inputs.transport} onChange={(v) => patch({ transport: v })} />
          <NumberField label="Försäkring" value={inputs.forsakring} onChange={(v) => patch({ forsakring: v })} />
          <NumberField label="Övriga fasta" value={inputs.ovrigaFasta} onChange={(v) => patch({ ovrigaFasta: v })} />
        </div>
        <div className="mt-4">
          <SectionTitle sub="Tillkommer bara i AB-scenariot (kr per år)">Administration i AB</SectionTitle>
          <div className="grid grid-cols-2 gap-3">
            <NumberField label="Bokföring/redovisning" value={inputs.bokforing} onChange={(v) => patch({ bokforing: v })} />
            <NumberField label="Företagskonto bank" value={inputs.bank} onChange={(v) => patch({ bank: v })} />
            <NumberField
              label="Bolagskostnader"
              value={inputs.bolagskostnader}
              onChange={(v) => patch({ bolagskostnader: v })}
              hjalp="Bolagsverket, deklarationshjälp, ev. revisor och andra kostnader som bara finns med AB."
            />
          </div>
        </div>
      </Card>

      <Card>
        <SectionTitle sub="Nya prylar, moms och avskrivningar">Inköp & moms</SectionTitle>
        <div className="grid grid-cols-2 gap-3">
          <NumberField
            label="Inköp av nya prylar per år (inkl. moms)"
            value={inputs.inkopPerAr}
            onChange={(v) => patch({ inkopPerAr: v })}
            suffix="kr"
            step={1000}
          />
          <NumberField
            label="Andel inköp med avdragsgill moms"
            value={inputs.andelInkopMoms}
            onChange={(v) => patch({ andelInkopMoms: v })}
            suffix="%"
            step={5}
            max={100}
            hjalp="Begagnat från privatpersoner saknar avdragsgill moms."
          />
          <NumberField
            label="Andel driftskostnader med moms"
            value={inputs.andelKostnadsMoms}
            onChange={(v) => patch({ andelKostnadsMoms: v })}
            suffix="%"
            step={5}
            max={100}
            hjalp="Försäkring och bankavgifter är momsfria; de flesta andra kostnader har 25 % moms."
          />
          <NumberField
            label="Avskrivningstid per pryl"
            value={inputs.avskrivningstid}
            onChange={(v) => patch({ avskrivningstid: v })}
            suffix="år"
            step={1}
            min={1}
            max={10}
          />
          <NumberField
            label="Restvärde vid försäljning"
            value={inputs.restvarde}
            onChange={(v) => patch({ restvarde: v })}
            suffix="% av inköp"
            step={5}
            max={100}
          />
        </div>
        <div className="mt-3">
          <Toggle
            label="Momsregistrerat AB"
            checked={inputs.momspliktig}
            onChange={(v) => patch({ momspliktig: v })}
            hjalp="Under 120 000 kr i omsättning kan bolaget vara momsbefriat: ingen utgående moms på hyrorna, men inte heller några momsavdrag."
          />
        </div>
        <div className="mt-3">
          <Varning>
            Uthyrning av lösöre har 25 % moms. Vid momsplikt blir {kr(inputs.arsintakter)} inkl. moms bara{' '}
            {kr(inputs.arsintakter / 1.25)} i bolaget – om du inte kan höja priserna mot kund.
          </Varning>
        </div>
      </Card>
    </div>
  )
}
