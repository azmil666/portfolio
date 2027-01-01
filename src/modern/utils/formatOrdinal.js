const NUMBER_FORMATTER = new Intl.NumberFormat('en-US')

/**
 * Formats a non-negative integer into a localized ordinal string (e.g. 1284 -> "1,284th").
 * Returns null for invalid, negative, or non-finite inputs.
 */
export function formatOrdinal(value) {
  if (value === null || value === undefined || value === '') return null
  const num = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(num) || num < 0) return null

  const n = Math.floor(num)
  const mod100 = n % 100
  let suffix = 'th'

  if (mod100 < 11 || mod100 > 13) {
    const mod10 = n % 10
    if (mod10 === 1) suffix = 'st'
    else if (mod10 === 2) suffix = 'nd'
    else if (mod10 === 3) suffix = 'rd'
  }

  return `${NUMBER_FORMATTER.format(n)}${suffix}`
}
