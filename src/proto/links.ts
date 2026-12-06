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

/** The hash that goes with the buddy chat: `#/buddy`, or `#/buddy?via=qr` when it was opened by the QR label. */
export function buddyHash(method?: PouchMethod | null): string {
  return method === 'QR' ? `${BUDDY_HASH}?via=qr` : BUDDY_HASH
}
