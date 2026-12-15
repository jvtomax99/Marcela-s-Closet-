/** Who a page of the app is for. Each person has her own page, look, words and closet. */
export type ProfileId = 'marce' | 'silmara'

export interface Saying {
  text: string
  source: string
}

/** The languages a video guide can be in: `guia-es.mp4`, `guide-en.mp4`. */
export type GuideLanguage = 'es' | 'en'

export interface Profile {
  id: ProfileId
  /** The name in the greeting and on the intro ("Marce", "Silmara"). */
  ownerName: string
  /** "Hola", "Oi": the greeting before her name. */
  greeting: string
  /** The language of the greeting and the sayings, for screen readers. */
  lang: string
  /** One a day, under the greeting. Real local sayings, not song lyrics. */
  sayings: Saying[]
  /**
   * Her "How it works" video guides in `guide/` beside her page, by language, the first one
   * playing first. Empty: no guide yet, and the play button hides.
   */
  guides: GuideLanguage[]
  /** Shows "Ask your Claude" on the Closet page: the file for her own Claude (Marce, 2026-12-14). */
  askClaude: boolean
  /** From her page to the app's main folder, where the offline helper lives. */
  root: string
  /**
   * Where her closet and settings are kept on the device. The whole jvtomax99.github.io
   * address shares one storage, so these must never be the same for two people, and must
   * never change once she has a closet (Marce's are the names her app always used).
   */
  storage: {
    database: string
    backupApp: string
    backupFilePrefix: string
    keyPrefix: string
    updateTriedKey: string
  }
}
