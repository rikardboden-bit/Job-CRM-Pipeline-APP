import { useMemo } from 'react'
import { Inputs, breakEven, jamfor, nettokurva } from '../lib/model'
import { kr, krSigned, kompakt, pct } from '../lib/format'
import { Card, Kpi, Rad, SectionTitle, Varning } from './ui'
import { NettoKurva } from './charts'

export function Dashboard({ inputs }: { inputs: Inputs }) {
  const j = useMemo(() => jamfor(inputs), [inputs])
  const kurva = useMemo(() => nettokurva(inputs), [inputs])
  const be = useMemo(() => breakEven(inputs), [inputs])
  const { privat, ab } = j

  return (
    <div className="grid gap-4">
      {/* KPI-rad */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi rubrik="Privat: netto efter skatt" varde={kr(privat.netto)} fotnot="per år" />
        <Kpi rubrik="AB: netto via lön + utdelning" varde={kr(ab.nettoPrivat)} fotnot={`+ ${kr(ab.kvarIBolaget)} kvar i bolaget`} />
        <Kpi
          rubrik="Skillnad (totalt värde)"
          varde={krSigned(j.fordelTotal)}
          fotnot={`${j.fordelProcent >= 0 ? '+' : ''}${pct(j.fordelProcent)} vs privat`}
          fardg={j.fordelTotal >= 0 ? 'pos' : 'neg'}
        />
        <Kpi
          rubrik="Break-even för AB"
          varde={be !== null ? `≈ ${kompakt(be)}/år` : 'Nås ej'}
          fotnot={be !== null ? (inputs.arsintakter >= be ? 'du ligger över nivån' : `${kompakt(be - inputs.arsintakter)} kvar dit`) : 'inom 0–1 mkr'}
          fardg={be !== null && inputs.arsintakter >= be ? 'pos' : 'neutral'}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi rubrik="Stannar i bolaget" varde={kr(ab.kvarIBolaget)} fotnot="vinst efter skatt som ej delas ut" />
        <Kpi rubrik="Kan återinvesteras" varde={kr(ab.aterinvesteringskapacitet)} fotnot="kassaflöde före nya inköp" />
        <Kpi
          rubrik="Effekt av momsavdrag"
          varde={krSigned(ab.momsfordel)}
          fotnot="ingående moms på inköp + kostnader"
          fardg={ab.momsfordel > 0 ? 'pos' : 'neutral'}
        />
        <Kpi rubrik="Effekt av administration" varde={krSigned(-ab.adminExkl)} fotnot="bokföring, bank, bolagskostnader" fardg="neg" />
      </div>

      {/* Kurva */}
      <Card>
        <SectionTitle sub="Vad du får ut netto vid olika intäktsnivåer, med dagens kostnadsstruktur">
          Privat vs AB över intäktsnivåer
        </SectionTitle>
        <NettoKurva data={kurva} breakEven={be} nuvarande={inputs.arsintakter} />
      </Card>

      {/* Transparenta beräkningar */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle sub="Beskattas som inkomst av tjänst / hobbyverksamhet">Privat scenario</SectionTitle>
          <Rad namn="Bruttointäkter" varde={privat.intakter} />
          <Rad namn="Rörliga kostnader (plattform m.m.)" varde={privat.rorligaKostnader} typ="avdrag" />
          <Rad namn="Fasta kostnader" varde={privat.fastaKostnader} typ="avdrag" />
          <Rad namn={`Avskrivning inköp (${inputs.avskrivningstid} år)`} varde={privat.avskrivning} typ="avdrag" />
          <Rad namn="Skattepliktigt överskott" varde={privat.overskott} typ="delsumma" />
          {privat.underskott > 0 && <Rad namn="Underskott (sparas upp till 5 år)" varde={privat.underskott} />}
          {privat.egenavgifter > 0 && <Rad namn="Egenavgifter (28,97 % på 75 %)" varde={privat.egenavgifter} typ="avdrag" />}
          <Rad namn={`Inkomstskatt (marginalskatt ${pct(privat.marginalskatt)})`} varde={privat.inkomstskatt} typ="avdrag" />
          <Rad namn="Netto kvar privat" varde={privat.netto} typ="summa" />
          <div className="mt-3">
            <Varning>
              Överskottet läggs ovanpå din lön på {kr(inputs.manadslon * 12)}/år och beskattas därför med marginalskatten{' '}
              {pct(privat.marginalskatt)}. Exakt klassificering (hobby vs näringsverksamhet) beror på Skatteverkets bedömning av
              självständighet, varaktighet och vinstsyfte.
            </Varning>
          </div>
        </Card>

        <Card>
          <SectionTitle sub="Moms, bolagsskatt och uttag via lön/utdelning">AB-scenario</SectionTitle>
          <Rad namn="Intäkter exkl. moms" varde={ab.intakterExklMoms} />
          <Rad namn="Utgående moms" varde={ab.utgaendeMoms} />
          <Rad namn="Ingående moms (kostnader + inköp)" varde={ab.ingaendeMomsKostnader + ab.ingaendeMomsInkop} />
          <Rad namn={ab.nettomoms >= 0 ? 'Nettomoms att betala' : 'Nettomoms att få tillbaka'} varde={Math.abs(ab.nettomoms)} typ="delsumma" />
          <div className="my-2 border-t border-[var(--grid)]" />
          <Rad namn="Driftskostnader exkl. moms" varde={ab.driftskostnaderExkl} typ="avdrag" />
          <Rad namn="Administration exkl. moms" varde={ab.adminExkl} typ="avdrag" />
          <Rad namn="Avskrivningar" varde={ab.avskrivning} typ="avdrag" />
          <Rad namn="Resultat före lön" varde={ab.resultatForeLon} typ="delsumma" />
          <Rad namn="Lön till dig" varde={ab.lon} typ="avdrag" />
          <Rad namn="Arbetsgivaravgifter (31,42 %)" varde={ab.arbetsgivaravgifter} typ="avdrag" />
          <Rad namn="Bolagsskatt (20,6 %)" varde={ab.bolagsskatt} typ="avdrag" />
          <Rad namn="Vinst efter skatt" varde={ab.vinstEfterSkatt} typ="delsumma" />
          <Rad namn={`Utdelning (${pct(inputs.utdelningsandel)} av vinsten)`} varde={ab.utdelning} />
          <Rad namn="Utdelningsskatt" varde={ab.utdelningsskatt} typ="avdrag" />
          <Rad namn="Netto privat (lön + utdelning)" varde={ab.nettoPrivat} typ="summa" />
          <Rad namn="Kvar i bolaget" varde={ab.kvarIBolaget} />
          {ab.utdelningOverGrans > 0 && (
            <div className="mt-3">
              <Varning>
                {kr(ab.utdelningOverGrans)} av utdelningen överstiger gränsbeloppet ({kr(inputs.gransbelopp + inputs.sparatUtrymme)}) och
                beskattas som tjänst i modellen.
              </Varning>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
