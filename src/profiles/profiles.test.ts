import { describe, expect, it } from 'vitest'
import { isBackupFor } from '../db/backup'
import { PROFILES, profile, profileFor } from './index'
import marce from '../../index.html?raw'
import silmara from '../../silmara/index.html?raw'
import silmaraManifest from '../../public/silmara/manifest.webmanifest?raw'

describe('profiles', () => {
  it("keeps Marce's storage names exactly as her closet has always used them", () => {
    expect(PROFILES.marce.storage).toEqual({
      database: 'closet',
      backupApp: 'closet',
      backupFilePrefix: 'closet-backup',
      keyPrefix: 'marcelas-closet',
      updateTriedKey: 'closet-update-tried',
    })
  })

  it("gives Silmara names that never touch Marce's", () => {
    const a = PROFILES.marce.storage
    const b = PROFILES.silmara.storage
    for (const name of Object.keys(a) as (keyof typeof a)[]) expect(b[name]).not.toBe(a[name])
    expect(b.updateTriedKey.startsWith(`${a.keyPrefix}:`)).toBe(false)
  })

  it('shows "Ask your Claude" only on Marce\'s page, as she asked', () => {
    expect(PROFILES.marce.askClaude).toBe(true)
    expect(PROFILES.silmara.askClaude).toBe(false)
  })

  it("reads whose page it is, and the main page is Marce's", () => {
    expect(profileFor('silmara').id).toBe('silmara')
    expect(profileFor(undefined).id).toBe('marce')
    expect(profileFor('someone-else').id).toBe('marce')
    expect(profile.id).toBe('marce')
  })

  it("turns down the other person's backup file", () => {
    const file = (app: string) => ({ app, version: 1, exportedAt: 0, items: [], outfits: [] })
    expect(isBackupFor(file('closet'), PROFILES.marce)).toBe(true)
    expect(isBackupFor(file('silmara-closet'), PROFILES.marce)).toBe(false)
    expect(isBackupFor(file('silmara-closet'), PROFILES.silmara)).toBe(true)
    expect(isBackupFor(file('closet'), PROFILES.silmara)).toBe(false)
  })

  it('each page names its own icon, colors and person', () => {
    expect(marce).not.toContain('data-profile')
    expect(silmara).toContain('data-profile="silmara"')
    for (const page of [marce, silmara]) {
      expect(page).toContain('href="apple-touch-icon.png?v=2"')
      expect(page).toContain('href="manifest.webmanifest"')
    }
    expect(marce).toContain('#fbf3ea')
    expect(silmara).toContain('#f8f0e3')
    const manifest = JSON.parse(silmaraManifest)
    expect(manifest.start_url).toBe('./')
    expect(manifest.scope).toBe('./')
  })
  it('has every guide a person lists, beside her page', () => {
    expect(PROFILES.marce.guides).toEqual(['es', 'en'])
    expect(PROFILES.silmara.guides).toEqual(['en'])
    // Only the names are listed (not loaded): each person's guide/ folder under public/.
    const files = Object.keys(import.meta.glob(['/public/guide/*', '/public/*/guide/*']))
    for (const person of Object.values(PROFILES)) {
      const folder = `/public/${person.id === 'marce' ? '' : `${person.id}/`}guide`
      for (const language of person.guides) {
        expect(files).toContain(`${folder}/${language === 'es' ? 'guia-es' : 'guide-en'}.mp4`)
        expect(files).toContain(`${folder}/poster-${language}.webp`)
      }
    }
  })
})
