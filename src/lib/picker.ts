// "Whose closet is this?" (Jose, 2026-11-30): one app for Marce and Silmara. The main page is
// Marce's; Silmara's page is `silmara/`. A new visitor at the main page picks once, before she
// adds the app to her home screen, so iPhone keeps the right face and name. Marce never sees it.

import type { ProfileId } from '../profiles'

/** The pick, remembered in this browser. Not under anyone's prefix: it decides whose page opens. */
export const PICK_KEY = 'closet-picker:choice'

/** Where Silmara's page is, from the main page. */
export const SILMARA_PAGE = './silmara/'

export interface PickerFacts {
  /** Whose page is open. */
  page: ProfileId
  /** The address's `?…` part: `?who=silmara` or `?who=marce` picks straight away. */
  search: string
  /** An earlier pick in this browser, if any. */
  saved: string | null
  /** Opened from the home screen: always the person it was added as. */
  standalone: boolean
  /** This browser already holds anything of Marce's (her closet or a setting). */
  marceHere: boolean
}

export type PickerDecision =
  | { kind: 'app'; remember?: ProfileId }
  | { kind: 'go'; to: string; remember?: ProfileId }
  | { kind: 'pick' }

/** What the main page does before the app opens. Silmara's page always just opens. */
export function decide(facts: PickerFacts): PickerDecision {
  if (facts.page !== 'marce') return { kind: 'app' }
  const who = new URLSearchParams(facts.search).get('who')
  if (who === 'silmara') return { kind: 'go', to: SILMARA_PAGE, remember: 'silmara' }
  if (who === 'marce') return { kind: 'app', remember: 'marce' }
  // Marce's home-screen app never asks: it was added as hers.
  if (facts.standalone) return { kind: 'app' }
  // Her closet is already here: this is Marce's browser, so it opens as hers even after a
  // pick of Silmara by mistake.
  if (facts.marceHere) return { kind: 'app', remember: 'marce' }
  if (facts.saved === 'silmara') return { kind: 'go', to: SILMARA_PAGE }
  if (facts.saved === 'marce') return { kind: 'app' }
  return { kind: 'pick' }
}

/** Whether this browser holds anything of Marce's: her database, or one of her settings. */
export function hasMarceSettings(keys: string[]): boolean {
  return keys.some((key) => key.startsWith('marcelas-closet:'))
}
