/**
 * Short codes for pieces, so her own Claude can name them in a chat and the app can find them
 * again ("Closet for Claude", Jose 2026-12-14). A code is made from the piece's id, so it is
 * never stored and stays the same in every file she exports: `P-` and the id's first six
 * letters. Two pieces whose ids start alike get longer codes, only those two.
 */

const SHORTEST = 6
const PREFIX = 'P-'

const letters = (id: string) => id.replace(/[^0-9a-z]/gi, '').toUpperCase()

/** Every piece's code, by piece id. */
export function pieceCodes(ids: string[]): Map<string, string> {
  const codes = new Map<string, string>()
  const clean = ids.map((id) => [id, letters(id)] as const)
  for (const [id, own] of clean) {
    let length = Math.min(SHORTEST, own.length)
    // Lengthen until no other piece's id starts the same way.
    while (length < own.length && clean.some(([other, theirs]) => other !== id && theirs.startsWith(own.slice(0, length)))) {
      length++
    }
    codes.set(id, PREFIX + own.slice(0, length))
  }
  return codes
}

export interface PastedLook {
  /** The pieces found, in the order Claude wrote them, each once. */
  itemIds: string[]
  /** Codes written that match no piece in her closet. */
  unknown: string[]
  /** From a "Name: …" line, if Claude wrote one. */
  name: string
}

/**
 * Reads a look out of what she pasted from her Claude: every `P-…` code, and a "Name:" line.
 * A code that matches no piece is kept apart, never guessed: a look only ever holds her own
 * pieces.
 */
export function readPastedLook(text: string, codes: Map<string, string>): PastedLook {
  const byCode = new Map([...codes].map(([id, code]) => [code, id]))
  const itemIds: string[] = []
  const unknown: string[] = []
  for (const match of text.matchAll(/\bP-([0-9A-Z]{4,40})\b/gi)) {
    const code = PREFIX + match[1].toUpperCase()
    const id = byCode.get(code)
    if (id) {
      if (!itemIds.includes(id)) itemIds.push(id)
    } else if (!unknown.includes(code)) {
      unknown.push(code)
    }
  }
  const named = /^[\s*_#>-]*(?:look\s+)?name\s*[:：]\s*(.+)$/im.exec(text)
  const name = named ? named[1].replace(/[*_`]+/g, '').trim().slice(0, 80) : ''
  return { itemIds, unknown, name }
}
