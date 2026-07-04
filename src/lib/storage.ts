import { useEffect, useState } from 'react'
import { DEFAULT_INPUTS, Inputs, jamfor } from './model'

const NYCKEL = 'ab-kalkylen:inputs'
const SPARADE_NYCKEL = 'ab-kalkylen:sparade'

export function useInputs(): [Inputs, (patch: Partial<Inputs>) => void, () => void] {
  const [inputs, setInputs] = useState<Inputs>(() => {
    try {
      const raw = localStorage.getItem(NYCKEL)
      if (raw) return { ...DEFAULT_INPUTS, ...JSON.parse(raw) }
    } catch {
      /* korrupt lagring – börja om */
    }
    return DEFAULT_INPUTS
  })

  useEffect(() => {
    localStorage.setItem(NYCKEL, JSON.stringify(inputs))
  }, [inputs])

  const patch = (p: Partial<Inputs>) => setInputs((prev) => ({ ...prev, ...p }))
  const reset = () => setInputs(DEFAULT_INPUTS)
  return [inputs, patch, reset]
}

export interface SparatScenario {
  id: string
  namn: string
  skapad: string
  inputs: Inputs
}

export function lasSparade(): SparatScenario[] {
  try {
    return JSON.parse(localStorage.getItem(SPARADE_NYCKEL) ?? '[]')
  } catch {
    return []
  }
}

export function sparaScenario(namn: string, inputs: Inputs): SparatScenario[] {
  const lista = lasSparade()
  lista.unshift({
    id: Math.random().toString(36).slice(2),
    namn,
    skapad: new Date().toISOString().slice(0, 10),
    inputs,
  })
  localStorage.setItem(SPARADE_NYCKEL, JSON.stringify(lista.slice(0, 20)))
  return lasSparade()
}

export function taBortScenario(id: string): SparatScenario[] {
  const lista = lasSparade().filter((s) => s.id !== id)
  localStorage.setItem(SPARADE_NYCKEL, JSON.stringify(lista))
  return lista
}

// ---------- Export ----------

export function exporteraCSV(inputs: Inputs) {
  const j = jamfor(inputs)
  const rader: [string, string | number][] = [
    ['Årsintäkter inkl. moms', inputs.arsintakter],
    ['--- PRIVAT ---', ''],
    ['Kostnader totalt', Math.round(j.privat.kostnaderTotalt)],
    ['Skattepliktigt överskott', Math.round(j.privat.overskott)],
    ['Egenavgifter', Math.round(j.privat.egenavgifter)],
    ['Inkomstskatt', Math.round(j.privat.inkomstskatt)],
    ['Netto privat', Math.round(j.privat.netto)],
    ['--- AKTIEBOLAG ---', ''],
    ['Intäkter exkl. moms', Math.round(j.ab.intakterExklMoms)],
    ['Utgående moms', Math.round(j.ab.utgaendeMoms)],
    ['Ingående moms', Math.round(j.ab.ingaendeMomsKostnader + j.ab.ingaendeMomsInkop)],
    ['Nettomoms', Math.round(j.ab.nettomoms)],
    ['Resultat före lön', Math.round(j.ab.resultatForeLon)],
    ['Lön', Math.round(j.ab.lon)],
    ['Arbetsgivaravgifter', Math.round(j.ab.arbetsgivaravgifter)],
    ['Bolagsskatt', Math.round(j.ab.bolagsskatt)],
    ['Vinst efter skatt', Math.round(j.ab.vinstEfterSkatt)],
    ['Utdelning', Math.round(j.ab.utdelning)],
    ['Utdelningsskatt', Math.round(j.ab.utdelningsskatt)],
    ['Netto privat via AB', Math.round(j.ab.nettoPrivat)],
    ['Kvar i bolaget', Math.round(j.ab.kvarIBolaget)],
    ['--- JÄMFÖRELSE ---', ''],
    ['Fördel AB (privat uttag)', Math.round(j.fordelPrivatUttag)],
    ['Fördel AB (totalt inkl. kvarhållet)', Math.round(j.fordelTotal)],
  ]
  const csv = 'Post;Belopp (kr)\n' + rader.map(([a, b]) => `${a};${b}`).join('\n')
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'ab-kalkylen.csv'
  a.click()
  URL.revokeObjectURL(url)
}
