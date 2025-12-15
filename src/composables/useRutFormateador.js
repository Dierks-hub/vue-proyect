export function formatRut(value) {
  if (!value) return ''

  const clean = String(value)
    .replace(/[^0-9kK]/g, '')
    .toUpperCase()

  if (clean.length < 2) {
    return clean
  }

  const body = clean.slice(0, -1)
  const dv = clean.slice(-1)

  const reversed = body.split('').reverse().join('')
  const chunks = reversed.match(/.{1,3}/g) || []
  const withDotsReversed = chunks.join('.')
  const formattedBody = withDotsReversed.split('').reverse().join('')

  return `${formattedBody}-${dv}`
}
