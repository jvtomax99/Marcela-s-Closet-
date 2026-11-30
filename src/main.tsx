import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter/wght.css'
import '@fontsource-variable/cormorant-garamond/wght.css'
import '@fontsource-variable/cormorant-garamond/wght-italic.css'
import '@fontsource/parisienne/400.css'
import './index.css'
import { App } from './App'
import { INTRO_FILES, introMusicFile } from './lib/intro'
import Dexie from 'dexie'
import { Picker } from './components/Picker'
import { decide, hasMarceSettings, PICK_KEY } from './lib/picker'
import { PROFILES, profile } from './profiles'

// Asks the browser not to clear the closet when the device runs low on space.
void navigator.storage?.persist?.()

// Offline support, only in the published version so it never gets in the way while developing.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  // On the very first visit the page loads before the offline helper starts, so once it
  // is in charge, fetch the app's own files again through it to keep a copy.
  const keepOfflineCopy = () => {
    const files = performance
      .getEntriesByType('resource')
      .map((entry) => entry.name)
      .filter((url) => new URL(url).origin === location.origin)
    // The intro's clip and music may still be downloading (or cancelled by Skip), so ask for
    // them again too: then the intro also plays offline after a single visit.
    const music = introMusicFile(document.createElement('audio').canPlayType('audio/mp4; codecs="mp4a.40.2"') !== '')
    for (const url of ['./', ...files, ...Object.values(INTRO_FILES), music]) void fetch(url).catch(() => undefined)
  }
  if (!navigator.serviceWorker.controller) {
    navigator.serviceWorker.addEventListener('controllerchange', keepOfflineCopy, { once: true })
  }
  // Relative, so the app works in a sub-folder (GitHub Pages serves it at /Marcela-s-Closet-/).
  // One helper for both pages, in the app's main folder (`../` from Silmara's page).
  void navigator.serviceWorker.register(`${profile.root}sw.js`)
}

const root = createRoot(document.getElementById('root')!)
const openApp = () =>
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  )

/**
 * Whose closet is this? Only the main page may ask, only a new visitor, and only once
 * (src/lib/picker.ts). Marce's browser and her home-screen app always open straight in.
 */
async function start() {
  let saved: string | null = null
  let keys: string[] = []
  try {
    saved = localStorage.getItem(PICK_KEY)
    keys = Object.keys(localStorage)
  } catch {
    // Private browsing: treated as a new visitor.
  }
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  let marceHere = hasMarceSettings(keys)
  if (profile.id === 'marce' && !marceHere && !standalone && !saved) {
    // Asks without creating it: a missing database stays missing.
    marceHere = await Dexie.exists(PROFILES.marce.storage.database).catch(() => false)
  }
  const decision = decide({ page: profile.id, search: window.location.search, saved, standalone, marceHere })
  if (decision.kind !== 'pick' && decision.remember) {
    try {
      localStorage.setItem(PICK_KEY, decision.remember)
    } catch {
      // Not kept: she may be asked again, nothing else changes.
    }
  }
  if (decision.kind === 'go') window.location.replace(decision.to)
  else if (decision.kind === 'pick')
    root.render(
      <StrictMode>
        <Picker onMarce={openApp} />
      </StrictMode>,
    )
  else openApp()
}

void start()
