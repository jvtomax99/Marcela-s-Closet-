/**
 * A very small PDF maker: text in Helvetica, JPEG photos and thin lines on A4 pages. Enough
 * for the "Closet for Claude" file, without adding a PDF library to the app. Pure, so it can
 * be tested.
 */

export const A4 = { width: 595.28, height: 841.89 }

/** A JPEG photo, as bytes, with its size in pixels. */
export interface PdfImage {
  bytes: Uint8Array
  width: number
  height: number
}

export type PdfMark =
  | { kind: 'text'; x: number; y: number; size: number; text: string; bold?: boolean; gray?: boolean }
  | { kind: 'image'; x: number; y: number; width: number; height: number; image: number }
  | { kind: 'line'; x1: number; y1: number; x2: number; y2: number }

/** One page; y counts up from the bottom edge, as PDF does. */
export type PdfPage = PdfMark[]

/** Characters Helvetica's WinAnsi encoding puts in 0x80–0x9F. */
const WIN_ANSI_EXTRA: Record<string, number> = {
  '€': 0x80, '‚': 0x82, 'ƒ': 0x83, '„': 0x84, '…': 0x85, '†': 0x86, '‡': 0x87, 'ˆ': 0x88,
  '‰': 0x89, 'Š': 0x8a, '‹': 0x8b, 'Œ': 0x8c, 'Ž': 0x8e, '‘': 0x91, '’': 0x92, '“': 0x93,
  '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97, '˜': 0x98, '™': 0x99, 'š': 0x9a, '›': 0x9b,
  'œ': 0x9c, 'ž': 0x9e, 'Ÿ': 0x9f,
}

/** Text as Helvetica can show it: Spanish and Portuguese letters stay, anything else becomes "?". */
export function winAnsi(text: string): number[] {
  return Array.from(text.normalize('NFC'), (char) => {
    const code = char.codePointAt(0) ?? 63
    if ((code >= 0x20 && code < 0x7f) || (code >= 0xa0 && code <= 0xff)) return code
    if (char === '\n' || char === '\t') return 0x20
    return WIN_ANSI_EXTRA[char] ?? 63
  })
}

/** Roughly how wide a character is in Helvetica, as a share of the font size. */
function charWidth(char: string): number {
  if ('il.,:;|!\'ìíjI '.includes(char)) return 0.28
  if ('ftr()[]-'.includes(char)) return 0.36
  if ('mwMW@%'.includes(char)) return 0.86
  if (char >= 'A' && char <= 'Z') return 0.68
  return 0.56
}

export const textWidth = (text: string, size: number) =>
  Array.from(text).reduce((sum, char) => sum + charWidth(char), 0) * size

/** Splits text into lines no wider than `width`, breaking between words (or inside a very long one). */
export function wrapText(text: string, size: number, width: number): string[] {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const tried = line ? `${line} ${word}` : word
    if (textWidth(tried, size) <= width) {
      line = tried
      continue
    }
    if (line) lines.push(line)
    let rest = word
    while (textWidth(rest, size) > width && rest.length > 1) {
      let cut = rest.length - 1
      while (cut > 1 && textWidth(rest.slice(0, cut), size) > width) cut--
      lines.push(rest.slice(0, cut))
      rest = rest.slice(cut)
    }
    line = rest
  }
  if (line) lines.push(line)
  return lines
}

const n = (value: number) => (Math.round(value * 100) / 100).toString()
const hex = (codes: number[]) => codes.map((code) => code.toString(16).padStart(2, '0')).join('')

function pageContent(page: PdfPage): string {
  const ops: string[] = []
  for (const mark of page) {
    if (mark.kind === 'text') {
      const font = mark.bold ? '/F2' : '/F1'
      const color = mark.gray ? '0.42 0.39 0.36 rg' : '0.09 0.07 0.05 rg'
      ops.push(`BT ${color} ${font} ${n(mark.size)} Tf ${n(mark.x)} ${n(mark.y)} Td <${hex(winAnsi(mark.text))}> Tj ET`)
    } else if (mark.kind === 'image') {
      ops.push(`q ${n(mark.width)} 0 0 ${n(mark.height)} ${n(mark.x)} ${n(mark.y)} cm /Im${mark.image} Do Q`)
    } else {
      ops.push(`q 0.8 0.77 0.73 RG 0.5 w ${n(mark.x1)} ${n(mark.y1)} m ${n(mark.x2)} ${n(mark.y2)} l S Q`)
    }
  }
  return ops.join('\n')
}

const ascii = (text: string) => Uint8Array.from(text, (char) => char.charCodeAt(0) & 0xff)

/** The finished file's bytes. */
export function makePdf(pages: PdfPage[], images: PdfImage[], title = ''): Uint8Array {
  const objects: Uint8Array[][] = []
  const add = (...parts: (string | Uint8Array)[]) => {
    objects.push(parts.map((part) => (typeof part === 'string' ? ascii(part) : part)))
    return objects.length
  }
  const catalog = add('') // filled in below, once the pages object exists
  const pagesRef = add('')
  const regular = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>')
  const bold = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>')
  const imageRefs = images.map((image) =>
    add(
      `<< /Type /XObject /Subtype /Image /Width ${image.width} /Height ${image.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.bytes.length} >>\nstream\n`,
      image.bytes,
      '\nendstream',
    ),
  )
  const xobjects = imageRefs.map((ref, index) => `/Im${index} ${ref} 0 R`).join(' ')
  const pageRefs = pages.map((page) => {
    const content = ascii(pageContent(page))
    const contentRef = add(`<< /Length ${content.length} >>\nstream\n`, content, '\nendstream')
    return add(
      `<< /Type /Page /Parent ${pagesRef} 0 R /MediaBox [0 0 ${n(A4.width)} ${n(A4.height)}] ` +
        `/Resources << /Font << /F1 ${regular} 0 R /F2 ${bold} 0 R >> /XObject << ${xobjects} >> >> /Contents ${contentRef} 0 R >>`,
    )
  })
  objects[catalog - 1] = [ascii(`<< /Type /Catalog /Pages ${pagesRef} 0 R >>`)]
  objects[pagesRef - 1] = [ascii(`<< /Type /Pages /Kids [${pageRefs.map((ref) => `${ref} 0 R`).join(' ')}] /Count ${pageRefs.length} >>`)]
  const info = add(`<< /Title <FEFF${Array.from({ length: title.length }, (_, i) => title.charCodeAt(i).toString(16).padStart(4, '0')).join('')}> /Producer (Closet) >>`)

  const chunks: Uint8Array[] = [ascii('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n')]
  let offset = chunks[0].length
  const offsets: number[] = []
  objects.forEach((parts, index) => {
    offsets.push(offset)
    for (const part of [ascii(`${index + 1} 0 obj\n`), ...parts, ascii('\nendobj\n')]) {
      chunks.push(part)
      offset += part.length
    }
  })
  const xref = [
    `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`,
    ...offsets.map((at) => `${at.toString().padStart(10, '0')} 00000 n \n`),
    `trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${offset}\n%%EOF\n`,
  ].join('')
  chunks.push(ascii(xref))

  const out = new Uint8Array(chunks.reduce((sum, chunk) => sum + chunk.length, 0))
  let at = 0
  for (const chunk of chunks) {
    out.set(chunk, at)
    at += chunk.length
  }
  return out
}
