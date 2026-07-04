const kr0 = new Intl.NumberFormat('sv-SE', { maximumFractionDigits: 0 })

export function kr(v: number): string {
  return `${kr0.format(Math.round(v))} kr`
}

export function krSigned(v: number): string {
  const s = kr0.format(Math.round(Math.abs(v)))
  return v >= 0 ? `+${s} kr` : `−${s} kr`
}

export function pct(v: number, decimals = 0): string {
  return `${v.toFixed(decimals).replace('.', ',')} %`
}

export function kompakt(v: number): string {
  if (Math.abs(v) >= 1_000_000) return `${(v / 1_000_000).toFixed(1).replace('.', ',')} mkr`
  if (Math.abs(v) >= 1000) return `${Math.round(v / 1000)} tkr`
  if (v === 0) return '0'
  return `${kr0.format(Math.round(v))} kr`
}
