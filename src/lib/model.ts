/**
 * Beräkningsmotor: privat (hobby/tjänst) vs aktiebolag för uthyrningsverksamhet.
 *
 * Alla belopp är kr per år om inget annat anges. Procentsatser lagras som 0–100.
 * Modellen är en förenklad simulering – inte skatterådgivning.
 */

// ---------- Skattesatser (redigerbara antaganden ligger i Inputs, dessa är fasta i lag) ----------
export const RATES = {
  moms: 0.25, // 25 % på uthyrning av lösöre
  arbetsgivaravgift: 0.3142,
  bolagsskatt: 0.206,
  utdelningsskatt: 0.20, // inom gränsbeloppet (3:12)
  egenavgifter: 0.2897, // hobbyverksamhet med överskott
  schablonavdragEgenavgifter: 0.25,
}

export interface Inputs {
  // --- Min ekonomi ---
  manadslon: number // bruttolön från anställning, kr/mån
  kommunalskatt: number // %
  statligGrans: number // brytpunkt för statlig skatt, kr/år (beskattningsbar förvärvsinkomst)
  statligSkatt: number // %
  marginalOverride: number | null // % – null = beräkna automatiskt
  egenavgifterHobby: boolean // räkna egenavgifter på hobbyöverskott

  // --- Uttag ur AB ---
  onskadLon: number // kr/år i lön från AB
  utdelningsandel: number // % av vinst efter skatt som delas ut (resten behålls)
  agarandel: number // %
  gransbelopp: number // förenklingsregeln, kr/år
  sparatUtrymme: number // sparat utdelningsutrymme, kr

  // --- Uthyrningen ---
  arsintakter: number // kr/år inkl. moms
  plattformsavgift: number // % av intäkter
  reparationer: number
  forvaring: number
  transport: number
  forsakring: number
  ovrigaFasta: number
  ovrigaRorliga: number // % av intäkter
  inkopPerAr: number // nya prylar, kr/år inkl. moms
  andelInkopMoms: number // % av inköp med avdragsgill moms
  andelKostnadsMoms: number // % av driftskostnader med avdragsgill moms
  avskrivningstid: number // år
  restvarde: number // % av inköpspris som restvärde efter avskrivningstiden
  antalPrylar: number
  intaktPerPryl: number // kr/år och pryl (hjälpvärde för sliders)

  // --- AB-administration ---
  bokforing: number
  bank: number
  bolagskostnader: number // Bolagsverket, deklaration, ev. revisor m.m.
  momspliktig: boolean
}

export const DEFAULT_INPUTS: Inputs = {
  manadslon: 58000,
  kommunalskatt: 32,
  statligGrans: 625800,
  statligSkatt: 20,
  marginalOverride: null,
  egenavgifterHobby: true,

  onskadLon: 0,
  utdelningsandel: 100,
  agarandel: 100,
  gransbelopp: 209550,
  sparatUtrymme: 0,

  arsintakter: 21000,
  plattformsavgift: 20,
  reparationer: 1500,
  forvaring: 0,
  transport: 500,
  forsakring: 1000,
  ovrigaFasta: 0,
  ovrigaRorliga: 5,
  inkopPerAr: 5000,
  andelInkopMoms: 100,
  andelKostnadsMoms: 75,
  avskrivningstid: 5,
  restvarde: 20,
  antalPrylar: 8,
  intaktPerPryl: 2600,

  bokforing: 6000,
  bank: 1500,
  bolagskostnader: 3000,
  momspliktig: true,
}

// ---------- Hjälpfunktioner ----------

/** Marginalskatt (%) på nästa intjänade krona ovanpå anställningen. */
export function marginalskatt(inp: Inputs): number {
  if (inp.marginalOverride != null) return inp.marginalOverride
  const arslon = inp.manadslon * 12
  const overGrans = arslon > inp.statligGrans
  return inp.kommunalskatt + (overGrans ? inp.statligSkatt : 0)
}

/** Momsdelen av ett belopp inkl. 25 % moms: belopp * 0.2 */
const momsdel = (inklBelopp: number) => inklBelopp * (RATES.moms / (1 + RATES.moms))

// ---------- Privat scenario ----------

export interface PrivatResult {
  intakter: number
  rorligaKostnader: number
  fastaKostnader: number
  avskrivning: number
  kostnaderTotalt: number
  overskott: number // skattepliktigt överskott (min 0)
  underskott: number // ev. underskott (sparas 5 år i hobby, visas som info)
  egenavgifter: number
  skattepliktigt: number
  marginalskatt: number // %
  inkomstskatt: number
  skattTotalt: number
  netto: number
}

export function beraknaPrivat(inp: Inputs, intakter = inp.arsintakter): PrivatResult {
  const marg = marginalskatt(inp) / 100
  const rorliga = intakter * (inp.plattformsavgift + inp.ovrigaRorliga) / 100
  const fasta = inp.reparationer + inp.forvaring + inp.transport + inp.forsakring + inp.ovrigaFasta
  // Privat: skala inköpen med intäktsnivån (samma logik som i kurvorna)
  const inkop = skalatInkop(inp, intakter)
  const avskrivning = inp.avskrivningstid > 0 ? inkop / inp.avskrivningstid : inkop
  const kostnader = rorliga + fasta + avskrivning
  const resultat = intakter - kostnader
  const overskott = Math.max(0, resultat)
  const underskott = Math.max(0, -resultat)

  let egenavgifter = 0
  let skattepliktigt = overskott
  if (inp.egenavgifterHobby && overskott >= 1000) {
    // Schablon: egenavgifter ≈ 28,97 % på 75 % av överskottet, avdragsgilla mot inkomstskatten
    egenavgifter = overskott * (1 - RATES.schablonavdragEgenavgifter) * RATES.egenavgifter
    skattepliktigt = overskott - egenavgifter
  }
  const inkomstskatt = skattepliktigt * marg
  const skattTotalt = egenavgifter + inkomstskatt
  return {
    intakter,
    rorligaKostnader: rorliga,
    fastaKostnader: fasta,
    avskrivning,
    kostnaderTotalt: kostnader,
    overskott,
    underskott,
    egenavgifter,
    skattepliktigt,
    marginalskatt: marg * 100,
    inkomstskatt,
    skattTotalt,
    netto: overskott - skattTotalt,
  }
}

// ---------- AB-scenario ----------

export interface ABResult {
  intakterInklMoms: number
  intakterExklMoms: number
  utgaendeMoms: number
  ingaendeMomsKostnader: number
  ingaendeMomsInkop: number
  nettomoms: number // positiv = betala, negativ = få tillbaka
  driftskostnaderExkl: number
  adminExkl: number
  inkopExkl: number
  avskrivning: number
  resultatForeLon: number
  lon: number
  arbetsgivaravgifter: number
  resultatEfterLon: number
  bolagsskatt: number
  vinstEfterSkatt: number
  utdelning: number
  utdelningInomGrans: number
  utdelningOverGrans: number
  utdelningsskatt: number
  lonNetto: number
  utdelningNetto: number
  nettoPrivat: number // lön netto + utdelning netto
  kvarIBolaget: number // vinst efter skatt som inte delas ut
  kassaflodeBolag: number // kassa som byggs i bolaget (efter inköp och utdelning)
  aterinvesteringskapacitet: number // kassaflöde före inköp som kan återinvesteras
  momsfordel: number // vad momsavdragen är värda per år
  adminkostnad: number // total admin exkl. moms
}

/** Inköpen antas skala proportionellt med intäkterna (relativt basscenariot). */
export function skalatInkop(inp: Inputs, intakter: number): number {
  if (inp.arsintakter <= 0) return inp.inkopPerAr
  return inp.inkopPerAr * (intakter / inp.arsintakter)
}

export function beraknaAB(inp: Inputs, intakter = inp.arsintakter): ABResult {
  const marg = marginalskatt(inp) / 100
  const moms = inp.momspliktig

  const intakterExkl = moms ? intakter / (1 + RATES.moms) : intakter
  const utgaendeMoms = intakter - intakterExkl

  // Driftskostnader (samma poster som privat), inkl. moms i indata
  const rorliga = intakter * (inp.plattformsavgift + inp.ovrigaRorliga) / 100
  const fasta = inp.reparationer + inp.forvaring + inp.transport + inp.forsakring + inp.ovrigaFasta
  const driftInkl = rorliga + fasta
  const adminInkl = inp.bokforing + inp.bank + inp.bolagskostnader
  const inkopInkl = skalatInkop(inp, intakter)

  const ingMomsKostnader = moms ? momsdel((driftInkl + adminInkl) * inp.andelKostnadsMoms / 100) : 0
  const ingMomsInkop = moms ? momsdel(inkopInkl * inp.andelInkopMoms / 100) : 0
  const nettomoms = utgaendeMoms - ingMomsKostnader - ingMomsInkop

  const driftExkl = driftInkl - (moms ? momsdel(driftInkl * inp.andelKostnadsMoms / 100) : 0)
  const adminExkl = adminInkl - (moms ? momsdel(adminInkl * inp.andelKostnadsMoms / 100) : 0)
  const inkopExkl = inkopInkl - ingMomsInkop
  const avskrivning = inp.avskrivningstid > 0 ? inkopExkl / inp.avskrivningstid : inkopExkl

  const resultatForeLon = intakterExkl - driftExkl - adminExkl - avskrivning

  // Lön begränsas av vad som finns i bolaget (lön + arbetsgivaravgifter)
  const maxLon = Math.max(0, resultatForeLon / (1 + RATES.arbetsgivaravgift))
  const lon = Math.min(inp.onskadLon, maxLon)
  const arbetsgivaravgifter = lon * RATES.arbetsgivaravgift

  const resultatEfterLon = resultatForeLon - lon - arbetsgivaravgifter
  const bolagsskatt = Math.max(0, resultatEfterLon) * RATES.bolagsskatt
  const vinstEfterSkatt = resultatEfterLon - bolagsskatt

  const agarandel = inp.agarandel / 100
  const utdelning = Math.max(0, vinstEfterSkatt) * (inp.utdelningsandel / 100) * agarandel
  const utrymme = inp.gransbelopp * agarandel + inp.sparatUtrymme
  const utdelningInomGrans = Math.min(utdelning, utrymme)
  const utdelningOverGrans = utdelning - utdelningInomGrans
  // Förenkling: utdelning över gränsbeloppet beskattas som tjänst med marginalskatten
  const utdelningsskatt =
    utdelningInomGrans * RATES.utdelningsskatt + utdelningOverGrans * marg

  const lonNetto = lon * (1 - marg)
  const utdelningNetto = utdelning - utdelningsskatt
  const kvarIBolaget = Math.max(0, vinstEfterSkatt) - utdelning

  // Kassaflöde: avskrivning är ingen utbetalning, inköpen är det
  const kassaflodeBolag = vinstEfterSkatt + avskrivning - inkopExkl - utdelning
  const aterinvesteringskapacitet = Math.max(0, vinstEfterSkatt + avskrivning - utdelning)

  return {
    intakterInklMoms: intakter,
    intakterExklMoms: intakterExkl,
    utgaendeMoms,
    ingaendeMomsKostnader: ingMomsKostnader,
    ingaendeMomsInkop: ingMomsInkop,
    nettomoms,
    driftskostnaderExkl: driftExkl,
    adminExkl,
    inkopExkl,
    avskrivning,
    resultatForeLon,
    lon,
    arbetsgivaravgifter,
    resultatEfterLon,
    bolagsskatt,
    vinstEfterSkatt,
    utdelning,
    utdelningInomGrans,
    utdelningOverGrans,
    utdelningsskatt,
    lonNetto,
    utdelningNetto,
    nettoPrivat: lonNetto + utdelningNetto,
    kvarIBolaget,
    kassaflodeBolag,
    aterinvesteringskapacitet,
    momsfordel: ingMomsKostnader + ingMomsInkop,
    adminkostnad: adminExkl,
  }
}

// ---------- Jämförelse ----------

export interface Jamforelse {
  privat: PrivatResult
  ab: ABResult
  /** AB:s privata netto minus privat netto */
  fordelPrivatUttag: number
  /** Som ovan men kvarhållet kapital värderas efter latent utdelningsskatt (20 %) */
  fordelTotal: number
  fordelProcent: number
  bolagsvarde: number // kvar i bolaget värderat netto (efter latent 20 % utdelningsskatt)
}

export function jamfor(inp: Inputs, intakter = inp.arsintakter): Jamforelse {
  const privat = beraknaPrivat(inp, intakter)
  const ab = beraknaAB(inp, intakter)
  const bolagsvarde = ab.kvarIBolaget * (1 - RATES.utdelningsskatt)
  const fordelPrivatUttag = ab.nettoPrivat - privat.netto
  const fordelTotal = fordelPrivatUttag + bolagsvarde
  return {
    privat,
    ab,
    fordelPrivatUttag,
    fordelTotal,
    fordelProcent: privat.netto !== 0 ? (fordelTotal / Math.abs(privat.netto)) * 100 : 0,
    bolagsvarde,
  }
}

// ---------- Kurvor och break-even ----------

export interface KurvPunkt {
  intakter: number
  privatNetto: number
  abNetto: number
  abNettoInklKvar: number
  fordel: number
}

export function nettokurva(inp: Inputs, maxIntakt = 600000, steg = 5000): KurvPunkt[] {
  const punkter: KurvPunkt[] = []
  for (let r = 0; r <= maxIntakt; r += steg) {
    const j = jamfor(inp, r)
    punkter.push({
      intakter: r,
      privatNetto: j.privat.netto,
      abNetto: j.ab.nettoPrivat,
      abNettoInklKvar: j.ab.nettoPrivat + j.bolagsvarde,
      fordel: j.fordelTotal,
    })
  }
  return punkter
}

/** Lägsta intäktsnivå där AB:s totala värde varaktigt slår privat (null om aldrig inom max). */
export function breakEven(inp: Inputs, maxIntakt = 1000000): number | null {
  const steg = 5000
  let kandidat: number | null = null
  for (let r = 0; r <= maxIntakt; r += steg) {
    const j = jamfor(inp, r)
    if (j.fordelTotal >= 0) {
      if (kandidat === null) kandidat = r
    } else {
      kandidat = null
    }
  }
  return kandidat
}

/** Adminkostnad (kr/år inkl. moms) där AB-fördelen äts upp vid nuvarande intäktsnivå. */
export function maxAdminForBreakEven(inp: Inputs): number | null {
  const test = (admin: number) => {
    const skala = (inp.bokforing + inp.bank + inp.bolagskostnader) || 1
    const f = admin / skala
    return jamfor({
      ...inp,
      bokforing: inp.bokforing * f,
      bank: inp.bank * f,
      bolagskostnader: inp.bolagskostnader * f,
    }).fordelTotal
  }
  if (test(0) < 0) return null // AB lönar sig inte ens utan admin
  let lo = 0
  let hi = 200000
  if (test(hi) >= 0) return hi
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2
    if (test(mid) >= 0) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}

// ---------- Förmögenhet över tid ----------

export interface FormogenhetPunkt {
  ar: number
  privat: number
  ab: number
}

/**
 * Enkel linjär ackumulering: samma års-resultat upprepas. Kvarhållet kapital i
 * bolaget värderas efter latent utdelningsskatt. Prylarnas restvärde ingår i
 * båda scenarierna och påverkar därför inte skillnaden nämnvärt.
 */
export function formogenhet(inp: Inputs, ar: number[] = [1, 3, 5]): FormogenhetPunkt[] {
  const j = jamfor(inp)
  const restvardePerAr = skalatInkop(inp, inp.arsintakter) * (inp.restvarde / 100)
  return ar.map((n) => ({
    ar: n,
    privat: (j.privat.netto + restvardePerAr) * n,
    ab: (j.ab.nettoPrivat + j.bolagsvarde + restvardePerAr) * n,
  }))
}

// ---------- Känslighet: vilka antaganden driver resultatet? ----------

export interface Drivkraft {
  namn: string
  /** Förändring i total AB-fördel när antagandet ökar 20 % */
  effekt: number
}

export function drivkrafter(inp: Inputs): Drivkraft[] {
  const bas = jamfor(inp).fordelTotal
  const delta = (andrad: Inputs) => jamfor(andrad).fordelTotal - bas
  const skala = 1.2
  const resultat: Drivkraft[] = [
    { namn: 'Uthyrningsintäkter +20 %', effekt: delta({ ...inp, arsintakter: inp.arsintakter * skala, inkopPerAr: inp.inkopPerAr }) },
    { namn: 'Inköp av prylar +20 %', effekt: delta({ ...inp, inkopPerAr: inp.inkopPerAr * skala }) },
    {
      namn: 'Adminkostnader +20 %',
      effekt: delta({ ...inp, bokforing: inp.bokforing * skala, bank: inp.bank * skala, bolagskostnader: inp.bolagskostnader * skala }),
    },
    {
      namn: 'Marginalskatt +5 p.e.',
      effekt: delta({ ...inp, marginalOverride: marginalskatt(inp) + 5 }),
    },
    { namn: 'Utdelningsandel +20 p.e.', effekt: delta({ ...inp, utdelningsandel: Math.min(100, inp.utdelningsandel + 20) }) },
    { namn: 'Momsplikt av/på', effekt: delta({ ...inp, momspliktig: !inp.momspliktig }) },
  ]
  return resultat.sort((a, b) => Math.abs(b.effekt) - Math.abs(a.effekt))
}

// ---------- Färdiga scenarier ----------

export interface Scenario {
  namn: string
  intakter: number
  beskrivning: string
}

export const SCENARIER: Scenario[] = [
  { namn: 'Hobby', intakter: 20000, beskrivning: 'Ungefär dagens nivå' },
  { namn: 'Aktiv sidoverksamhet', intakter: 75000, beskrivning: 'Fler prylar, jämn uthyrning' },
  { namn: 'Seriös sidoverksamhet', intakter: 150000, beskrivning: 'Bred prylpark, återkommande kunder' },
  { namn: 'Mini-business', intakter: 300000, beskrivning: 'Halvprofessionell verksamhet' },
  { namn: 'Tillväxtcase', intakter: 500000, beskrivning: 'Uthyrning som riktig sidobusiness' },
]

export type Rekommendation = 'privat' | 'intressant' | 'ab'

export function rekommendation(fordelTotal: number, admin: number): Rekommendation {
  if (fordelTotal > Math.max(2000, admin * 0.25)) return 'ab'
  if (fordelTotal > -2000) return 'intressant'
  return 'privat'
}

export const REK_TEXT: Record<Rekommendation, string> = {
  privat: 'Privat verkar enklare',
  intressant: 'AB börjar bli intressant',
  ab: 'AB kan vara ekonomiskt motiverat',
}
