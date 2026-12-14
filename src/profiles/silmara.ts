import type { Profile } from './types'

/** Silmara: "Bossa carioca" (Jose, 2026-11-30), her page in `silmara/`. */
export const silmara: Profile = {
  id: 'silmara',
  ownerName: 'Silmara',
  greeting: 'Oi',
  lang: 'pt-BR',
  // Brazilian popular sayings. Silmara can change or add to these.
  sayings: [
    { text: 'Devagar se vai ao longe.', source: 'Ditado popular' },
    { text: 'Quem não arrisca, não petisca.', source: 'Ditado popular' },
    { text: 'A primeira impressão é a que fica.', source: 'Ditado popular' },
    { text: 'Água mole em pedra dura, tanto bate até que fura.', source: 'Ditado popular' },
    { text: 'Rio de Janeiro, a Cidade Maravilhosa.', source: 'Assim chamam o Rio' },
    { text: 'Quem espera sempre alcança.', source: 'Ditado popular' },
    { text: 'Deus é brasileiro.', source: 'Ditado popular' },
  ],
  // Her own guide (Jose, 2026-12-01): English, read by Dani, a Brazilian voice, in her look.
  guides: ['en'],
  // Marce asked for it for herself only; Silmara's page leaves it out for now.
  askClaude: false,
  root: '../',
  storage: {
    database: 'silmara-closet',
    backupApp: 'silmara-closet',
    backupFilePrefix: 'silmara-closet-backup',
    keyPrefix: 'silmaras-closet',
    updateTriedKey: 'silmaras-closet:update-tried',
  },
}
