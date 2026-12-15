import { describe, expect, it } from 'vitest'
import { pieceCodes, readPastedLook } from './pieceCodes'

const ids = ['3f9a2b11-0000-4000-8000-000000000001', '0c11d4aa-0000-4000-8000-000000000002', '9e77a0ff-0000-4000-8000-000000000003']

describe('piece codes', () => {
  it('makes a short code from each id, the same every time', () => {
    const codes = pieceCodes(ids)
    expect(codes.get(ids[0])).toBe('P-3F9A2B')
    expect(codes.get(ids[1])).toBe('P-0C11D4')
    expect(pieceCodes([...ids].reverse())).toEqual(codes)
  })

  it('lengthens only the codes of ids that start alike', () => {
    const twins = ['abcdef12-0000-4000-8000-000000000001', 'abcdef34-0000-4000-8000-000000000002']
    const codes = pieceCodes([...twins, ids[0]])
    expect(codes.get(twins[0])).toBe('P-ABCDEF1')
    expect(codes.get(twins[1])).toBe('P-ABCDEF3')
    expect(codes.get(ids[0])).toBe('P-3F9A2B')
  })
})

describe('a look pasted from Claude', () => {
  const codes = pieceCodes(ids)

  it('finds her pieces by code, in order, once each, and reads the name', () => {
    const text = `Here's one for the rain!\n\n**Name:** Rainy Tuesday\np-0c11d4, P-3F9A2B and P-0C11D4 again`
    expect(readPastedLook(text, codes)).toEqual({ itemIds: [ids[1], ids[0]], unknown: [], name: 'Rainy Tuesday' })
  })

  it('never guesses a code that is not in her closet', () => {
    const look = readPastedLook('P-3F9A2B, P-FFFFFF', codes)
    expect(look.itemIds).toEqual([ids[0]])
    expect(look.unknown).toEqual(['P-FFFFFF'])
  })

  it('reads nothing from text without codes', () => {
    expect(readPastedLook('Wear the blue jeans with the white tee', codes)).toEqual({ itemIds: [], unknown: [], name: '' })
  })
})

describe('a look pasted from Claude, as Claude writes markdown', () => {
  const codes = pieceCodes(ids)

  it('reads codes in underlines, with a no-break hyphen, and a bold "Name" label', () => {
    const text = '**Name**: Sunday brunch\n- __P-3F9A2B__\n- _P‑0C11D4_\n- `P-9E77A0`,P-FFFFFF'
    expect(readPastedLook(text, codes)).toEqual({ itemIds: ids, unknown: ['P-FFFFFF'], name: 'Sunday brunch' })
  })

  it('never reads a piece out of a longer code or a word ending in P', () => {
    expect(readPastedLook('XP-3F9A2B P-3F9A2BX', codes)).toEqual({ itemIds: [], unknown: ['P-3F9A2BX'], name: '' })
  })
})
