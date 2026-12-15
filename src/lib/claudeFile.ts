import { CATEGORIES, type ClothingItem, type Outfit } from '../types'
import {
  CATEGORY_LABELS,
  CLAUDE_LABELS as L,
  FORMALITY_LABELS,
  OCCASION_LABELS,
  PATTERN_LABELS,
  SEASON_LABELS,
} from './labels'
import { A4, makePdf, wrapText, type PdfImage, type PdfPage } from './pdf'

/** A piece as the file shows it: its words, without the photo (that comes as `photo`). */
export type FilePiece = Omit<ClothingItem, 'photo'> & { code: string; photo: number | null }

export interface ClosetFile {
  owner: string
  /** "December 14, 2026" */
  date: string
  pieces: FilePiece[]
  looks: Outfit[]
  images: PdfImage[]
}

const MARGIN = 48
const GAP = 20
const CELL_WIDTH = (A4.width - MARGIN * 2 - GAP) / 2
const PHOTO_WIDTH = 105
const PHOTO_HEIGHT = 140
const ROW = 162
const TEXT_X = PHOTO_WIDTH + 12
const TEXT_WIDTH = CELL_WIDTH - TEXT_X

/** The lines under a piece's name: what it is, its colors, and her tags. */
export function pieceLines(piece: FilePiece): string[] {
  const list = (values: string[]) => (values.length > 0 ? values.join(', ') : L.any)
  return [
    `${CATEGORY_LABELS[piece.category]} · ${L.fieldDressiness(piece.formality, FORMALITY_LABELS[piece.formality])}`,
    `${L.fieldColors}: ${piece.colors.join(', ')}`,
    `${L.fieldPattern}: ${PATTERN_LABELS[piece.pattern]}${piece.fabric ? ` · ${L.fieldFabric}: ${piece.fabric}` : ''}`,
    `${L.fieldSeasons}: ${list(piece.seasons.map((season) => SEASON_LABELS[season]))}`,
    `${L.fieldOccasions}: ${list(piece.occasions.map((occasion) => OCCASION_LABELS[occasion]))}`,
    ...(piece.tags.length > 0 ? [`${L.fieldTags}: ${piece.tags.join(', ')}`] : []),
    ...(piece.favorite ? [L.favorite] : []),
  ]
}

/** Pieces in the closet's own shelf order (tops, bottoms, dresses…), then by name. */
export function shelfOrder<T extends Pick<ClothingItem, 'category' | 'name'>>(pieces: T[]): T[] {
  return [...pieces].sort(
    (a, b) => CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category) || a.name.localeCompare(b.name),
  )
}

/** Lays the closet out on A4 pages: rules for Claude first, then two pieces a row, then her saved looks. */
export function closetPages(file: ClosetFile): PdfPage[] {
  const pages: PdfPage[] = [[]]
  let page = pages[0]
  let y = A4.height - MARGIN
  const newPage = () => {
    page = []
    pages.push(page)
    y = A4.height - MARGIN
  }
  const room = (height: number) => {
    if (y - height < MARGIN) newPage()
  }
  const paragraph = (text: string, size: number, options: { bold?: boolean; gray?: boolean; indent?: number } = {}) => {
    const indent = options.indent ?? 0
    for (const line of wrapText(text, size, A4.width - MARGIN * 2 - indent)) {
      room(size * 1.4)
      y -= size * 1.4
      page.push({ kind: 'text', x: MARGIN + indent, y, size, text: line, bold: options.bold, gray: options.gray })
    }
  }
  const heading = (text: string) => {
    room(60)
    y -= 14
    page.push({ kind: 'line', x1: MARGIN, y1: y, x2: A4.width - MARGIN, y2: y })
    y -= 8
    paragraph(text, 14, { bold: true })
    y -= 6
  }

  paragraph(L.fileTitle(file.owner), 22, { bold: true })
  y -= 2
  paragraph(L.fileMade(file.date, file.pieces.length, file.looks.length), 10, { gray: true })
  y -= 10
  paragraph(L.forClaude, 11, { bold: true })
  for (const rule of L.fileRules(file.owner, file.date)) {
    paragraph(rule, 10)
    y -= 3
  }
  for (const line of L.fileExample) paragraph(line, 10, { bold: true, indent: 16 })

  heading(L.filePieces)
  // Every line of a piece's words is kept: a row grows past the photo when her tags run long.
  const cells = file.pieces.map((piece) => {
    const lines = [
      ...wrapText(piece.code, 10.5, TEXT_WIDTH).map((text) => ({ text, size: 10.5, bold: true })),
      ...wrapText(piece.name, 10, TEXT_WIDTH).map((text) => ({ text, size: 10, bold: true })),
      ...pieceLines(piece).flatMap((line) => wrapText(line, 8.5, TEXT_WIDTH).map((text) => ({ text, size: 8.5, bold: false }))),
    ]
    const height = lines.reduce((sum, line) => sum + line.size * 1.3, 4)
    return { piece, lines, height }
  })
  for (let index = 0; index < cells.length; index += 2) {
    const pair = cells.slice(index, index + 2)
    const row = Math.max(PHOTO_HEIGHT, ...pair.map((cell) => cell.height)) + ROW - PHOTO_HEIGHT
    room(row)
    const top = y - 8
    y -= row
    pair.forEach(({ piece, lines }, column) => {
      const x = MARGIN + column * (CELL_WIDTH + GAP)
      if (piece.photo !== null) {
        page.push({ kind: 'image', x, y: top - PHOTO_HEIGHT, width: PHOTO_WIDTH, height: PHOTO_HEIGHT, image: piece.photo })
      } else {
        page.push({ kind: 'text', x: x + 8, y: top - 20, size: 9, text: L.noPhoto, gray: true })
      }
      let lineY = top - 2
      lines.forEach((line, at) => {
        // A little air between the name and the details.
        if (at > 0 && line.size === 8.5 && lines[at - 1].size !== 8.5) lineY -= 2
        lineY -= line.size * 1.3
        page.push({ kind: 'text', x: x + TEXT_X, y: lineY, size: line.size, text: line.text, bold: line.bold })
      })
    })
  }

  heading(L.fileLooks)
  if (file.looks.length === 0) paragraph(L.fileNoLooks, 10, { gray: true })
  const byId = new Map(file.pieces.map((piece) => [piece.id, piece]))
  for (const look of file.looks) {
    room(40)
    y -= 4
    const rated = look.rating > 0 ? ` (${L.rated(look.rating)})` : ''
    paragraph(`${look.name || L.namePlaceholder}${rated}`, 10.5, { bold: true })
    const pieces = look.itemIds.flatMap((id) => {
      const piece = byId.get(id)
      return piece ? [`${piece.code} ${piece.name}`] : []
    })
    paragraph(pieces.join(' · '), 9.5, { indent: 12 })
  }
  return pages
}

/** The whole file's bytes. */
export function closetPdf(file: ClosetFile): Uint8Array {
  return makePdf(closetPages(file), file.images, L.fileTitle(file.owner))
}
