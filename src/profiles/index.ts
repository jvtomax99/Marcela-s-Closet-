import { marce } from './marce'
import { silmara } from './silmara'
import type { Profile, ProfileId } from './types'

export type { GuideLanguage, Profile, ProfileId, Saying } from './types'

export const PROFILES: Record<ProfileId, Profile> = { marce, silmara }

/** The profile named on a page (`<html data-profile="silmara">`); the main page is Marce's. */
export function profileFor(value: string | null | undefined): Profile {
  return value === 'silmara' ? silmara : marce
}

/** Whose page this is, read once before anything opens the closet. */
export const profile: Profile = profileFor(
  typeof document === 'undefined' ? undefined : document.documentElement.dataset.profile,
)

/** A small setting's name in `localStorage`, under this person's own prefix. */
export const storageKey = (name: string) => `${profile.storage.keyPrefix}:${name}`
