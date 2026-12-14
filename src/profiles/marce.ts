import type { Profile } from './types'

/** Marce: "Salsa caleña", the app's main page. Her names are the ones her closet already uses. */
export const marce: Profile = {
  id: 'marce',
  ownerName: 'Marce',
  greeting: 'Hola',
  lang: 'es',
  // Sayings from Cali. Marce can change or add to these.
  sayings: [
    { text: 'Cali es Cali, lo demás es loma.', source: 'Dicho caleño' },
    { text: 'Cali, la sucursal del cielo.', source: 'Así le dicen a Cali' },
    { text: 'Oiga, mire, vea.', source: 'El saludo de Cali' },
    { text: 'Cali, capital mundial de la salsa.', source: 'Cali, Valle del Cauca' },
  ],
  guides: ['es', 'en'],
  // Her own Claude sees her closet from a file she adds to it (Jose, 2026-12-14).
  askClaude: true,
  root: './',
  storage: {
    database: 'closet',
    backupApp: 'closet',
    backupFilePrefix: 'closet-backup',
    keyPrefix: 'marcelas-closet',
    updateTriedKey: 'closet-update-tried',
  },
}
