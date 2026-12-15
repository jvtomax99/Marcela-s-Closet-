import { describe, expect, it } from 'vitest'
import { closetPdf, closetPages, pieceLines, shelfOrder, type FilePiece } from './claudeFile'
import { makePdf, winAnsi, wrapText } from './pdf'

const latin1 = (bytes: Uint8Array) => Array.from(bytes, (byte) => String.fromCharCode(byte)).join('')

const piece = (over: Partial<FilePiece> = {}): FilePiece => ({
  id: 'a',
  code: 'P-AAAAAA',
  name: 'Blusa de seda',
  category: 'top',
  colors: ['burgundy'],
  pattern: 'solid',
  formality: 4,
  seasons: [],
  occasions: ['work', 'date'],
  favorite: true,
  fabric: 'silk',
  tags: ['regalo de mamá'],
  createdAt: 1,
  photo: null,
  ...over,
})

describe('the PDF maker', () => {
  it('keeps Spanish and Portuguese letters and swaps the rest for "?"', () => {
    expect(winAnsi('ñ á ç ’')).toEqual([0xf1, 0x20, 0xe1, 0x20, 0xe7, 0x20, 0x92])
    expect(winAnsi('👗')).toEqual([63])
  })

  it('wraps text between words', () => {
    const lines = wrapText('one two three four five six seven', 10, 60)
    expect(lines.length).toBeGreaterThan(1)
    expect(lines.join(' ')).toBe('one two three four five six seven')
  })

  it('writes a file whose index points at every object', () => {
    const jpeg = { bytes: new Uint8Array([0xff, 0xd8, 0xff, 0xd9]), width: 2, height: 2 }
    const text = latin1(makePdf([[{ kind: 'text', x: 10, y: 10, size: 12, text: 'Hola' }, { kind: 'image', x: 0, y: 0, width: 20, height: 20, image: 0 }]], [jpeg], 'Test'))
    expect(text.startsWith('%PDF-1.4')).toBe(true)
    expect(text.trimEnd().endsWith('%%EOF')).toBe(true)
    const startxref = Number(/startxref\n(\d+)/.exec(text)?.[1])
    expect(text.slice(startxref, startxref + 4)).toBe('xref')
    const offsets = [...text.slice(startxref).matchAll(/^(\d{10}) 00000 n $/gm)].map((match) => Number(match[1]))
    offsets.forEach((offset, index) => expect(text.slice(offset).startsWith(`${index + 1} 0 obj`)).toBe(true))
    expect(text).toContain('<486f6c61> Tj')
    expect(text).toContain('/Im0 Do')
  })
})

describe('the Closet for Claude file', () => {
  it('keeps every word of a piece with long tags, however long', () => {
    const tags = Array.from({ length: 30 }, (_, index) => `tag number ${index}`)
    const pages = closetPages({ owner: 'Marce', date: 'x', pieces: [piece({ tags })], looks: [], images: [] })
    const words = pages.flat().flatMap((mark) => (mark.kind === 'text' ? [mark.text] : [])).join(' ')
    expect(words).toContain('tag number 29')
  })

  it('lists what a piece is, its colors and her tags', () => {
    const lines = pieceLines(piece())
    expect(lines).toContain('Colors: burgundy')
    expect(lines).toContain('Occasions: Work, Date')
    expect(lines).toContain('Seasons: any')
    expect(lines).toContain('Tags: regalo de mamá')
    expect(lines).toContain('Favorite')
  })

  it('puts pieces in shelf order: tops before bottoms before shoes', () => {
    const sorted = shelfOrder([piece({ category: 'shoes', name: 'A' }), piece({ category: 'bottom', name: 'B' }), piece({ category: 'top', name: 'C' })])
    expect(sorted.map((one) => one.category)).toEqual(['top', 'bottom', 'shoes'])
  })

  it('tells Claude the rules, then every code, then her saved looks with their codes', () => {
    const pieces = Array.from({ length: 14 }, (_, index) => piece({ id: `id${index}`, code: `P-${index}${index}${index}AAA`, name: `Piece ${index}` }))
    const looks = [{ id: 'l', signature: 'id0,id1', itemIds: ['id0', 'id1'], status: 'saved' as const, name: 'Office Tuesday', rating: 4, createdAt: 1 }]
    const pages = closetPages({ owner: 'Marce', date: 'December 14, 2026', pieces, looks, images: [] })
    const words = pages.flat().flatMap((mark) => (mark.kind === 'text' ? [mark.text] : []))
    expect(words[0]).toBe("Marce's closet")
    expect(words.join(' ')).toContain('Never suggest buying anything')
    for (const one of pieces) expect(words).toContain(one.code)
    expect(words).toContain('Office Tuesday (rated 4 of 5)')
    expect(words.join(' ')).toContain('P-000AAA Piece 0 · P-111AAA Piece 1')
    expect(pages.length).toBeGreaterThan(1)
    for (const mark of pages.flat()) if (mark.kind === 'text') expect(mark.y).toBeGreaterThan(40)
    expect(latin1(closetPdf({ owner: 'Marce', date: 'x', pieces, looks, images: [] })).startsWith('%PDF')).toBe(true)
  })
})
