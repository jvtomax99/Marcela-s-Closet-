import type { ClothingItem, OnMePhoto, Outfit, Wear } from '../types'
import { profile, type Profile } from '../profiles'
import { db } from './index'

/** Everything in the closet, photos included, as one file that can be saved anywhere. */
interface BackupFile {
  /** Whose closet: `closet` (Marce's, as always) or `silmara-closet`. */
  app: string
  version: 1
  exportedAt: number
  items: (Omit<ClothingItem, 'photo'> & { photo: EncodedPhoto })[]
  outfits: Outfit[]
  /** Added with wear tracking. Older files have none, and older app versions ignore it. */
  wears?: Wear[]
  /** Added with the "On me" photos. Older files have none, and older app versions ignore it. */
  onMe?: (Omit<OnMePhoto, 'photo'> & { photo: EncodedPhoto })[]
}

interface EncodedPhoto {
  type: string
  base64: string
}

async function toBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer())
  let binary = ''
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return btoa(binary)
}

function fromBase64(base64: string, type: string): Blob {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return new Blob([bytes], { type })
}

export async function exportCloset(): Promise<File> {
  const [items, outfits, wears, onMe] = await Promise.all([
    db.items.toArray(),
    db.outfits.toArray(),
    db.wears.toArray(),
    db.onMe.toArray(),
  ])
  const backup: BackupFile = {
    app: profile.storage.backupApp,
    version: 1,
    exportedAt: Date.now(),
    items: await Promise.all(
      items.map(async (item) => ({
        ...item,
        photo: { type: item.photo.type, base64: await toBase64(item.photo) },
      })),
    ),
    outfits,
    wears,
    onMe: await Promise.all(
      onMe.map(async (each) => ({
        ...each,
        photo: { type: each.photo.type, base64: await toBase64(each.photo) },
      })),
    ),
  }
  const date = new Date().toISOString().slice(0, 10)
  return new File([JSON.stringify(backup)], `${profile.storage.backupFilePrefix}-${date}.json`, { type: 'application/json' })
}

/** A backup of this person's closet (another person's file is turned down, so closets never mix). */
export function isBackupFor(value: unknown, owner: Profile): value is BackupFile {
  const data = value as BackupFile
  return data?.app === owner.storage.backupApp && Array.isArray(data.items) && Array.isArray(data.outfits)
}

/**
 * Adds a backup's pieces and looks to this closet. Nothing already here is removed;
 * a piece or look that exists in both is replaced by the backup's version.
 */
export async function importCloset(file: Blob): Promise<{ items: number; outfits: number; wears: number; onMe: number }> {
  let data: unknown
  try {
    data = JSON.parse(await file.text())
  } catch {
    throw new Error('not-a-backup')
  }
  if (!isBackupFor(data, profile)) throw new Error('not-a-backup')
  const backup = data

  const items: ClothingItem[] = backup.items.map((item) => ({
    ...item,
    photo: fromBase64(item.photo.base64, item.photo.type),
  }))

  const wears = Array.isArray(backup.wears) ? backup.wears : []
  const onMe: OnMePhoto[] = (Array.isArray(backup.onMe) ? backup.onMe : []).map((each) => ({
    ...each,
    photo: fromBase64(each.photo.base64, each.photo.type),
  }))

  await db.transaction('rw', [db.items, db.outfits, db.wears, db.onMe], async () => {
    await db.items.bulkPut(items)
    for (const outfit of backup.outfits) {
      // The same look may already exist here under another id; keep one copy.
      const existing = await db.outfits.where('signature').equals(outfit.signature).first()
      await db.outfits.put({ ...outfit, id: existing?.id ?? outfit.id })
    }
    await db.wears.bulkPut(wears)
    await db.onMe.bulkPut(onMe)
  })
  return { items: items.length, outfits: backup.outfits.length, wears: wears.length, onMe: onMe.length }
}
