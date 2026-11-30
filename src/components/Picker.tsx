import { useState } from 'react'
import { motion } from 'framer-motion'
import { PICKER_LABELS } from '../lib/labels'
import { PICK_KEY, SILMARA_PAGE } from '../lib/picker'
import { PROFILES, type ProfileId } from '../profiles'

/** Each person's card is her app icon: her face, "CLOSET" and her name. */
const CARDS: { id: ProfileId; image: string; tilt: number }[] = [
  { id: 'marce', image: './icon-512.png?v=2', tilt: -2.5 },
  { id: 'silmara', image: `${SILMARA_PAGE}icon-512.png?v=2`, tilt: 2 },
]

const EASE = [0.22, 1, 0.36, 1] as const

/**
 * "Whose closet is this?" (Jose, 2026-11-30): shown once, on the main page, to a new visitor.
 * After the pick it says how to add the app to the home screen, then opens her page.
 */
export function Picker({ onMarce }: { onMarce: () => void }) {
  const [picked, setPicked] = useState<ProfileId | null>(null)

  const pick = (id: ProfileId) => {
    try {
      localStorage.setItem(PICK_KEY, id)
    } catch {
      // Private browsing: she'll be asked again next time, nothing else changes.
    }
    setPicked(id)
  }
  const open = () => {
    if (picked === 'silmara') window.location.replace(SILMARA_PAGE)
    else onMarce()
  }
  const back = () => {
    try {
      localStorage.removeItem(PICK_KEY)
    } catch {
      // Nothing was kept.
    }
    setPicked(null)
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col items-center justify-center px-4 py-12 text-center sm:px-8">
      <p className="flex items-center gap-3 text-eyebrow text-muted uppercase">
        <span aria-hidden="true" className="h-px w-8 bg-accent" />
        {PICKER_LABELS.kicker}
        <span aria-hidden="true" className="h-px w-8 bg-accent" />
      </p>
      {picked === null ? (
        <motion.div key="choose" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }}>
          <h1 className="mt-4 font-serif text-headline font-light italic">{PICKER_LABELS.title}</h1>
          <p className="mt-3 font-serif text-quote text-muted italic">{PICKER_LABELS.lead}</p>
          <ul className="mt-10 grid grid-cols-2 gap-5 sm:gap-10">
            {CARDS.map((card) => (
              <li key={card.id}>
                <button
                  type="button"
                  onClick={() => pick(card.id)}
                  className="group block w-full"
                  aria-label={PROFILES[card.id].ownerName}
                >
                  <span
                    className="block bg-mat p-[4%] shadow-print transition-transform duration-500 group-hover:rotate-0"
                    style={{ transform: `rotate(${card.tilt}deg)` }}
                  >
                    <img src={card.image} alt="" className="block aspect-square w-full object-cover" />
                  </span>
                  <span className="mt-4 block font-script text-[2rem] leading-none text-accent">
                    {PROFILES[card.id].ownerName}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </motion.div>
      ) : (
        <motion.div
          key="ready"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="flex max-w-md flex-col items-center"
        >
          <span className="mt-8 block w-40 rotate-[-2deg] bg-mat p-[4%] shadow-print sm:w-48">
            <img src={CARDS.find((card) => card.id === picked)!.image} alt="" className="block aspect-square w-full" />
          </span>
          <h1 className="mt-8 font-script text-greeting text-accent">{PICKER_LABELS.hello(PROFILES[picked].ownerName)}</h1>
          <p className="mt-3 text-sm text-muted">{PICKER_LABELS.install}</p>
          <button type="button" onClick={open} className="key-ink mt-8 rounded-full px-8 py-3.5 text-eyebrow uppercase">
            {PICKER_LABELS.open}
          </button>
          <button type="button" onClick={back} className="mt-5 text-eyebrow text-muted uppercase underline-offset-4 hover:underline">
            {PICKER_LABELS.back}
          </button>
        </motion.div>
      )}
    </main>
  )
}
