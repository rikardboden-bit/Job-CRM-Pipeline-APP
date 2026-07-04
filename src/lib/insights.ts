import {
  Inputs,
  Jamforelse,
  RATES,
  breakEven,
  drivkrafter,
  jamfor,
  marginalskatt,
  maxAdminForBreakEven,
} from './model'
import { kr, pct } from './format'

export interface Insikt {
  typ: 'positiv' | 'negativ' | 'neutral'
  text: string
}

/**
 * Regelbaserad "AI-insikt": förklarar resultatet i klartext utifrån vilka
 * komponenter som faktiskt driver skillnaden mellan scenarierna.
 */
export function insikter(inp: Inputs): Insikt[] {
  const j = jamfor(inp)
  const ut: Insikt[] = []
  const be = breakEven(inp)
  const admin = j.ab.adminExkl
  const momsfordel = j.ab.momsfordel

  // Huvudslutsats
  if (j.fordelTotal > 0) {
    ut.push({
      typ: 'positiv',
      text: `Vid ${kr(inp.arsintakter)} i årsintäkter ger AB-scenariot totalt ${kr(j.fordelTotal)} mer per år än att fortsätta privat (privat uttag plus värdet av det som stannar i bolaget).`,
    })
  } else {
    ut.push({
      typ: 'negativ',
      text: `Vid ${kr(inp.arsintakter)} i årsintäkter förlorar du ${kr(-j.fordelTotal)} per år på AB jämfört med att fortsätta privat.`,
    })
  }

  // Break-even
  if (be !== null && be > inp.arsintakter) {
    ut.push({
      typ: 'neutral',
      text: `AB börjar löna sig först runt ${kr(be)} i årsintäkter med dina nuvarande antaganden – ungefär ${(be / Math.max(1, inp.arsintakter)).toFixed(1).replace('.', ',')}× dagens nivå.`,
    })
  } else if (be !== null && be <= inp.arsintakter) {
    ut.push({
      typ: 'positiv',
      text: `Du ligger redan över break-even-nivån (cirka ${kr(be)} i årsintäkter).`,
    })
  } else {
    ut.push({
      typ: 'negativ',
      text: 'Med nuvarande antaganden når AB aldrig break-even inom simulerat intervall – kostnadsstrukturen behöver ändras för att AB ska löna sig.',
    })
  }

  // Admin vs momsfördel
  if (admin > momsfordel && j.fordelTotal < 0) {
    ut.push({
      typ: 'negativ',
      text: `AB blir inte bättre här eftersom administrationen (${kr(admin)}/år) äter upp momsfördelen (${kr(momsfordel)}/år).`,
    })
  } else if (momsfordel > admin) {
    ut.push({
      typ: 'positiv',
      text: `Momsavdragen (${kr(momsfordel)}/år) täcker mer än administrationskostnaden (${kr(admin)}/år) – momsregistreringen bär sig själv.`,
    })
  }

  const maxAdmin = maxAdminForBreakEven(inp)
  if (maxAdmin !== null && maxAdmin < 100000) {
    ut.push({
      typ: 'neutral',
      text: `Administrationskostnader över ungefär ${kr(maxAdmin)}/år äter upp hela AB-fördelen på den här intäktsnivån.`,
    })
  }

  // Skattekilar: lön vs utdelning vs privat
  const marg = marginalskatt(inp) / 100
  const lonKil = 1 - (1 - marg) / (1 + RATES.arbetsgivaravgift)
  const utdKil = 1 - (1 - RATES.bolagsskatt) * (1 - RATES.utdelningsskatt)
  const privatKilPct =
    j.privat.overskott > 0 ? (j.privat.skattTotalt / j.privat.overskott) * 100 : marg * 100
  if (utdKil < marg) {
    ut.push({
      typ: 'neutral',
      text: `Utdelningsvägen beskattas med cirka ${pct(utdKil * 100)} totalt (bolagsskatt + utdelningsskatt inom gränsbeloppet), medan varje extra privat krona beskattas med cirka ${pct(privatKilPct)}. Lön från AB kostar cirka ${pct(lonKil * 100)} inklusive arbetsgivaravgifter – därför är utdelning nästan alltid rätt uttagsväg för dig.`,
    })
  }

  // Återinvestering
  if (inp.utdelningsandel < 100 && j.ab.kvarIBolaget > 0) {
    ut.push({
      typ: 'positiv',
      text: `Du behåller ${kr(j.ab.kvarIBolaget)}/år i bolaget. Eftersom du inte behöver pengarna privat (lön på ${kr(inp.manadslon * 12)}/år) kan AB vara mer fördelaktigt: kapital som återinvesteras i prylar beskattas bara med bolagsskatt ${pct(RATES.bolagsskatt * 100)} i stället för din marginalskatt ${pct(marg * 100)}.`,
    })
  } else if (j.ab.momsfordel > 0 && inp.inkopPerAr < inp.arsintakter * 0.1) {
    ut.push({
      typ: 'neutral',
      text: 'AB blir mer intressant om du återinvesterar mycket i nya prylar – då växer både momsavdragen och avskrivningarna som sänker bolagets skatt.',
    })
  }

  // Utdelning över gränsbeloppet
  if (j.ab.utdelningOverGrans > 0) {
    ut.push({
      typ: 'negativ',
      text: `${kr(j.ab.utdelningOverGrans)} av utdelningen ligger över gränsbeloppet och beskattas som tjänst – sänk utdelningen eller spara utrymme.`,
    })
  }

  // Största drivkraften
  const d = drivkrafter(inp)[0]
  if (d && Math.abs(d.effekt) > 100) {
    ut.push({
      typ: 'neutral',
      text: `Känsligast antagande just nu: ${d.namn.toLowerCase()} ändrar AB-fördelen med ${kr(Math.abs(d.effekt))}/år.`,
    })
  }

  return ut
}

/** Kort sammanfattning av var AB-fördelen kommer ifrån. */
export function fordelskallor(j: Jamforelse): { namn: string; varde: number }[] {
  return [
    { namn: 'Momsavdrag (ingående moms)', varde: j.ab.momsfordel },
    { namn: 'Lägre skatt på utdelning', varde: j.ab.utdelning > 0 ? j.ab.utdelning * (j.privat.marginalskatt / 100 - 0.2) : 0 },
    { namn: 'Kvarhållen vinst (lägre skatt nu)', varde: j.bolagsvarde },
    { namn: 'Administrationskostnader', varde: -j.ab.adminExkl },
    { namn: 'Utgående moms på intäkterna', varde: -(j.ab.utgaendeMoms) },
  ]
}
