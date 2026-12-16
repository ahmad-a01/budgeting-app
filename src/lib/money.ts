/**
 * All money in Sortwell is stored as whole cents (integers), never as
 * floating-point dollars, so totals never drift by a cent.
 */
export type Cents = number

/** Turn what someone typed ("1,200", "$45.5", "11.99") into cents. Returns null if it isn't a number. */
export function parseCents(input: string): Cents | null {
  const cleaned = input.replace(/[$,\s]/g, '')
  if (cleaned === '') return 0
  if (!/^\d*(\.\d{0,2})?$/.test(cleaned)) return null
  const [whole = '0', fraction = ''] = cleaned.split('.')
  return Number(whole || '0') * 100 + Number(fraction.padEnd(2, '0'))
}

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const usdWhole = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

/** Format cents as US dollars. Whole-dollar amounts drop the ".00". */
export function formatCents(cents: Cents): string {
  return cents % 100 === 0 ? usdWhole.format(cents / 100) : usd.format(cents / 100)
}

/** Share of `total` as a whole percentage (0 when total is 0). */
export function percentOf(part: Cents, total: Cents): number {
  if (total <= 0) return 0
  return Math.round((part / total) * 100)
}

/** Cents as plain text for an input box: 120000 → "1200", 1199 → "11.99", 0 → "". */
export function centsToInput(cents: Cents): string {
  if (!cents) return ''
  return (cents / 100).toFixed(2).replace(/\.00$/, '')
}
