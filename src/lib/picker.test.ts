import { describe, expect, it } from 'vitest'
import { decide, hasMarceSettings, SILMARA_PAGE, type PickerFacts } from './picker'

const fresh: PickerFacts = { page: 'marce', search: '', saved: null, standalone: false, marceHere: false }

describe('whose closet is this', () => {
  it('asks a new visitor at the main page', () => {
    expect(decide(fresh)).toEqual({ kind: 'pick' })
  })

  it('never asks Marce: her closet or settings are already in this browser', () => {
    expect(decide({ ...fresh, marceHere: true })).toEqual({ kind: 'app', remember: 'marce' })
  })

  it("never asks in a home-screen app, even after a pick in Safari", () => {
    expect(decide({ ...fresh, standalone: true })).toEqual({ kind: 'app' })
    expect(decide({ ...fresh, standalone: true, saved: 'silmara' })).toEqual({ kind: 'app' })
  })

  it("opens as Marce in her browser even after Silmara was picked there by mistake", () => {
    expect(decide({ ...fresh, saved: 'silmara', marceHere: true })).toEqual({ kind: 'app', remember: 'marce' })
  })

  it('remembers the pick', () => {
    expect(decide({ ...fresh, saved: 'silmara' })).toEqual({ kind: 'go', to: SILMARA_PAGE })
    expect(decide({ ...fresh, saved: 'marce' })).toEqual({ kind: 'app' })
  })

  it('picks from the link: ?who=silmara or ?who=marce', () => {
    expect(decide({ ...fresh, search: '?who=silmara' })).toEqual({ kind: 'go', to: SILMARA_PAGE, remember: 'silmara' })
    expect(decide({ ...fresh, search: '?who=marce&intro=0' })).toEqual({ kind: 'app', remember: 'marce' })
  })

  it("Silmara's page always opens as hers, whatever was picked", () => {
    expect(decide({ ...fresh, page: 'silmara', saved: 'marce', marceHere: true })).toEqual({ kind: 'app' })
  })

  it("spots Marce's settings by their names, and only hers", () => {
    expect(hasMarceSettings(['marcelas-closet:last-backup'])).toBe(true)
    expect(hasMarceSettings(['silmaras-closet:today', 'closet-picker:choice', 'other-site'])).toBe(false)
  })
})
