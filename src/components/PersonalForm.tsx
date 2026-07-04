import { Inputs } from '../lib/model'
import { pct } from '../lib/format'
import { Card, NumberField, SectionTitle, SliderField, Toggle, Varning } from './ui'

export function PersonalForm({ inputs, patch }: { inputs: Inputs; patch: (p: Partial<Inputs>) => void }) {
  const autoMarg = inputs.kommunalskatt + (inputs.manadslon * 12 > inputs.statligGrans ? inputs.statligSkatt : 0)
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <SectionTitle sub="Din anställning och hur extra inkomster beskattas">Min ekonomi</SectionTitle>
        <div className="grid grid-cols-2 gap-3">
          <NumberField label="Månadslön från anställning" value={inputs.manadslon} onChange={(v) => patch({ manadslon: v })} suffix="kr/mån" step={1000} />
          <NumberField label="Kommunalskatt" value={inputs.kommunalskatt} onChange={(v) => patch({ kommunalskatt: v })} suffix="%" step={0.5} max={40} />
          <NumberField
            label="Brytpunkt statlig skatt"
            value={inputs.statligGrans}
            onChange={(v) => patch({ statligGrans: v })}
            suffix="kr/år"
            step={10000}
            hjalp="Redigerbart antagande. Över denna årsinkomst betalas statlig skatt på 20 %."
          />
          <NumberField label="Statlig skatt" value={inputs.statligSkatt} onChange={(v) => patch({ statligSkatt: v })} suffix="%" step={1} max={30} />
        </div>
        <div className="mt-3">
          <NumberField
            label={`Marginalskatt på extra inkomst (auto: ${pct(autoMarg)})`}
            value={inputs.marginalOverride ?? autoMarg}
            onChange={(v) => patch({ marginalOverride: v })}
            suffix="%"
            step={1}
            max={70}
            hjalp="Skatten på varje extra intjänad krona ovanpå din lön. Beräknas automatiskt från kommunalskatt + statlig skatt, men kan justeras här."
          />
          {inputs.marginalOverride != null && (
            <button className="mt-1 text-xs text-[var(--accent)] underline" onClick={() => patch({ marginalOverride: null })}>
              Återgå till automatisk beräkning
            </button>
          )}
        </div>
        <div className="mt-3">
          <Toggle
            label="Räkna egenavgifter på hobbyöverskott"
            checked={inputs.egenavgifterHobby}
            onChange={(v) => patch({ egenavgifterHobby: v })}
            hjalp="Hobbyverksamhet med överskott betalar egenavgifter (~28,97 % på 75 % av överskottet). Stäng av om du antar ren tjänstebeskattning."
          />
        </div>
      </Card>

      <Card>
        <SectionTitle sub="Hur du vill ta ut pengar ur aktiebolaget">Uttag ur AB</SectionTitle>
        <div className="grid grid-cols-2 gap-3">
          <NumberField
            label="Önskad egen lön från AB"
            value={inputs.onskadLon}
            onChange={(v) => patch({ onskadLon: v })}
            suffix="kr/år"
            step={5000}
            hjalp="Lön ovanpå din anställning beskattas med din marginalskatt plus arbetsgivaravgifter i bolaget – oftast dyrast. 0 kr är vanligt när man redan har hög lön."
          />
          <NumberField label="Ägarandel" value={inputs.agarandel} onChange={(v) => patch({ agarandel: v })} suffix="%" step={5} max={100} />
          <NumberField
            label="Gränsbelopp (förenklingsregeln)"
            value={inputs.gransbelopp}
            onChange={(v) => patch({ gransbelopp: v })}
            suffix="kr/år"
            step={1000}
            hjalp="Schablonbelopp enligt 3:12-reglerna. Utdelning inom gränsbeloppet beskattas med 20 %. Uppdatera till aktuellt års belopp."
          />
          <NumberField
            label="Sparat utdelningsutrymme"
            value={inputs.sparatUtrymme}
            onChange={(v) => patch({ sparatUtrymme: v })}
            suffix="kr"
            step={10000}
            hjalp="Outnyttjat gränsbelopp från tidigare år ökar hur mycket du kan ta ut till 20 % skatt."
          />
        </div>
        <div className="mt-4">
          <SliderField
            label="Andel av vinsten som delas ut (resten stannar i bolaget)"
            value={inputs.utdelningsandel}
            onChange={(v) => patch({ utdelningsandel: v })}
            min={0}
            max={100}
            format={(v) => pct(v)}
            hjalp="0 % = allt återinvesteras i bolaget. 100 % = hela vinsten efter bolagsskatt delas ut."
          />
          <p className="mt-2 text-xs text-[var(--ink-muted)]">
            Strategi just nu:{' '}
            {inputs.onskadLon > 0 && 'lön + '}
            {inputs.utdelningsandel > 0 && `utdelning ${pct(inputs.utdelningsandel)}`}
            {inputs.utdelningsandel < 100 && ` · ${pct(100 - inputs.utdelningsandel)} behålls i bolaget`}
          </p>
        </div>
        <div className="mt-3">
          <Varning>
            Modellen förenklar 3:12-reglerna: utdelning över gränsbeloppet antas beskattas med din marginalskatt. Jobbskatteavdrag,
            pensionseffekter och löneuttagskrav ingår inte.
          </Varning>
        </div>
      </Card>
    </div>
  )
}
