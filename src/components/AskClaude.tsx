import { useCallback, useEffect, useMemo, useState } from 'react'
import { saveLook } from '../db'
import { outfitSignature } from '../engine'
import { closetPdf, shelfOrder, type FilePiece } from '../lib/claudeFile'
import { photoAsJpeg } from '../lib/image'
import { CLAUDE_LABELS as L, OWNER_NAME } from '../lib/labels'
import type { PdfImage } from '../lib/pdf'
import { pieceCodes, readPastedLook } from '../lib/pieceCodes'
import { profile } from '../profiles'
import type { ClothingItem, Outfit } from '../types'
import { download } from './BackupControls'
import { OutfitCollage } from './OutfitCollage'
import { Sheet } from './Sheet'

const FILE_DATE = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

/** Her closet as one PDF for her own Claude: every piece with its photo and code, and her saved looks. */
async function makeClosetFile(items: ClothingItem[], outfits: Outfit[]): Promise<{ file: File; missing: number }> {
  const codes = pieceCodes(items.map((item) => item.id))
  const images: PdfImage[] = []
  const pieces: FilePiece[] = []
  let missing = 0
  // One photo at a time: a few hundred at once could run a phone out of memory.
  for (const item of shelfOrder(items)) {
    let photo: number | null = null
    try {
      images.push(await photoAsJpeg(item.photo))
      photo = images.length - 1
    } catch {
      // An unreadable photo still lists the piece, marked "No photo"; she is told how many.
      missing++
    }
    const { photo: _blob, ...words } = item
    pieces.push({ ...words, code: codes.get(item.id) ?? '', photo })
  }
  const looks = outfits.filter((outfit) => outfit.status === 'saved').sort((a, b) => b.createdAt - a.createdAt)
  const bytes = closetPdf({ owner: OWNER_NAME, date: FILE_DATE.format(Date.now()), pieces, looks, images })
  const day = new Date().toISOString().slice(0, 10)
  const prefix = profile.storage.backupFilePrefix.replace(/-backup$/, '')
  return { file: new File([bytes as BlobPart], L.fileName(prefix, day), { type: 'application/pdf' }), missing }
}

interface AddLookProps {
  items: ClothingItem[]
  outfits: Outfit[]
  onDone: () => void
}

/** The box she pastes her Claude's look into. Only codes of her own pieces count. */
function AddLookFromClaude({ items, outfits, onDone }: AddLookProps) {
  const [text, setText] = useState('')
  const [name, setName] = useState('')
  const [nameTouched, setNameTouched] = useState(false)
  const [saving, setSaving] = useState(false)
  const codes = useMemo(() => pieceCodes(items.map((item) => item.id)), [items])
  const byId = useMemo(() => new Map(items.map((item) => [item.id, item])), [items])
  const pasted = useMemo(() => readPastedLook(text, codes), [text, codes])
  const pieces = pasted.itemIds.flatMap((id) => byId.get(id) ?? [])
  const shownName = nameTouched ? name : pasted.name
  const already =
    pieces.length > 1 &&
    outfits.some((outfit) => outfit.status === 'saved' && outfit.signature === outfitSignature(pasted.itemIds))

  const save = async () => {
    if (pieces.length < 2 || already) return
    setSaving(true)
    try {
      await saveLook(pasted.itemIds, shownName.trim() || L.namePlaceholder)
      onDone()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="pb-4">
      <label className="block">
        <span className="text-eyebrow uppercase text-muted">{L.pasteLabel}</span>
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={5}
          placeholder={'Name: Rainy Tuesday\nP-1A2B3C, P-4D5E6F, P-7A8B9C'}
          className="mt-2 w-full resize-y rounded-board border border-line bg-surface p-3 text-base leading-relaxed outline-none placeholder:text-muted/60 focus:border-accent"
        />
      </label>
      <p className="mt-1.5 text-sm text-muted">{L.pasteHint}</p>

      {pasted.unknown.length > 0 && (
        <p role="alert" className="mt-4 text-sm text-accent">
          {L.unknown(pasted.unknown.join(', '))}
        </p>
      )}

      {pieces.length > 0 && (
        <>
          <p className="mt-6 text-eyebrow uppercase text-muted">{L.found(pieces.length)}</p>
          <div className="mt-3 overflow-hidden rounded-board">
            <OutfitCollage items={pieces} />
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted">{pieces.map((piece) => piece.name).join(' · ')}</p>
          <label className="mt-6 block">
            <span className="text-eyebrow uppercase text-muted">{L.nameLabel}</span>
            <input
              value={shownName}
              onChange={(event) => {
                setNameTouched(true)
                setName(event.target.value)
              }}
              placeholder={L.namePlaceholder}
              className="mt-1 w-full border-b border-line bg-transparent py-2 font-serif text-2xl outline-none placeholder:text-muted/60 focus:border-accent"
            />
          </label>
        </>
      )}

      {text.trim() && pieces.length < 2 && (
        <p className="mt-4 text-sm text-muted">{L.needTwo}</p>
      )}
      {already && (
        <p role="status" className="mt-4 text-sm text-ink">
          {L.already}
        </p>
      )}

      <button
        type="button"
        onClick={save}
        disabled={pieces.length < 2 || already || saving}
        className="key-ink mt-8 w-full rounded-full py-4 text-eyebrow uppercase disabled:opacity-50"
      >
        {L.save}
      </button>
    </div>
  )
}

interface AskClaudeProps {
  items: ClothingItem[]
  outfits: Outfit[]
}

/** "Ask your Claude": the file for her own Claude, and the way back for the looks it writes. */
export function AskClaude({ items, outfits }: AskClaudeProps) {
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [adding, setAdding] = useState(false)
  /**
   * The finished file, waiting for her to tap "Save or share". iPhone opens the share sheet
   * only right after a tap, and making the file can take longer than that, so making and
   * sharing are two taps. Kept until the closet changes, so a second try doesn't remake it.
   */
  const [ready, setReady] = useState<{ file: File; note: string } | null>(null)
  const close = useCallback(() => setAdding(false), [])

  useEffect(() => setReady(null), [items, outfits])

  const share = async (file: File) => {
    try {
      await navigator.share({ files: [file], title: L.makeFile })
      setStatus(L.made)
      setReady(null)
    } catch (error) {
      if ((error as Error).name === 'AbortError') return
      download(file)
      setStatus(L.madeUnsure)
    }
  }

  const makeFile = async () => {
    setBusy(true)
    setReady(null)
    setStatus(L.making)
    try {
      const { file, missing } = await makeClosetFile(items, outfits)
      const note = missing > 0 ? ` ${L.missingPhotos(missing)}` : ''
      if (navigator.canShare?.({ files: [file] })) {
        setReady({ file, note })
        setStatus('')
      } else {
        download(file)
        setStatus(L.made + note)
      }
    } catch {
      setStatus(L.failed)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="mt-24 border-t border-line pt-8 text-sm text-muted">
      <p className="font-serif text-xl text-ink italic">{L.section}</p>
      <p className="mt-1.5 max-w-md leading-relaxed">{L.sectionBody}</p>
      <p className="mt-1.5 max-w-md leading-relaxed">{L.privacy}</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
        <button
          type="button"
          onClick={makeFile}
          disabled={busy}
          className="py-2 text-eyebrow uppercase text-ink hover:text-accent disabled:opacity-50"
        >
          {L.makeFile}
        </button>
        <button
          type="button"
          onClick={() => {
            setStatus('')
            setAdding(true)
          }}
          disabled={busy}
          className="py-2 text-eyebrow uppercase text-ink hover:text-accent disabled:opacity-50"
        >
          {L.addLook}
        </button>
      </div>
      {status && (
        <p role="status" className="mt-2 max-w-md text-ink">
          {status}
        </p>
      )}
      {ready && (
        <div className="mt-2">
          <p role="status" className="max-w-md text-ink">
            {L.ready}
            {ready.note}
          </p>
          <button
            type="button"
            onClick={() => share(ready.file)}
            className="key-ink mt-4 rounded-full px-6 py-3.5 text-eyebrow uppercase"
          >
            {L.share}
          </button>
        </div>
      )}

      <Sheet open={adding} onClose={close} title={L.sheetTitle}>
        {adding && (
          <AddLookFromClaude
            items={items}
            outfits={outfits}
            onDone={() => {
              setAdding(false)
              setStatus(L.saved)
            }}
          />
        )}
      </Sheet>
    </section>
  )
}
