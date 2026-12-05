/**
 * Deep links into the prototype.
 *
 *   <site>/#/buddy          opens the private buddy chat, as if the NFC tag was tapped
 *   <site>/#/buddy?via=qr   same, as if the QR label was scanned
 *
 * A hash route is used on purpose: it works on any static host (GitHub Pages,
 * Vercel, Netlify...) without server rewrites, and survives a sub-path base like /luna/.
 */
export type PouchMethod = 'NFC' | 'QR'
export type DeepLink = { kind: 'buddy'; method: PouchMethod }

export const BUDDY_HASH = '#/buddy'

export function parseDeepLink(hash: string): DeepLink | null {
  const [path, query = ''] = hash.replace(/^#/, '').split('?')
  if (path.replace(/\/+$/, '') !== '/buddy') return null
  const via = new URLSearchParams(query).get('via')
  return { kind: 'buddy', method: via?.toLowerCase() === 'qr' ? 'QR' : 'NFC' }
}

/** Absolute link to write to the NFC tag (or encode in the QR label) for the site you're viewing. */
export function buddyLink(method: PouchMethod = 'NFC'): string {
  const base = new URL(import.meta.env.BASE_URL, window.location.origin).href
  return base + (method === 'QR' ? `${BUDDY_HASH}?via=qr` : BUDDY_HASH)
}

/** True on localhost / private-network addresses, where a link can't work from another phone. */
export function isLocalAddress(): boolean {
  const h = window.location.hostname
  return h === 'localhost' || h === '127.0.0.1' || h === '[::1]' || /^(10|192\.168|172\.(1[6-9]|2\d|3[01]))\./.test(h) || h.endsWith('.local')
}
