import { profile } from '../profiles'
import type { Category, ColorName, Formality, Occasion, Pattern, Season } from '../types'

export const CATEGORY_LABELS: Record<Category, string> = {
  top: 'Top',
  bottom: 'Bottom',
  dress: 'Dress',
  outerwear: 'Outerwear',
  shoes: 'Shoes',
  bag: 'Bag',
  accessory: 'Accessory',
}

export const CATEGORY_PLURALS: Record<Category, string> = {
  top: 'Tops',
  bottom: 'Bottoms',
  dress: 'Dresses',
  outerwear: 'Outerwear',
  shoes: 'Shoes',
  bag: 'Bags',
  accessory: 'Accessories',
}

export const FORMALITY_LABELS: Record<Formality, string> = {
  1: 'Casual',
  2: 'Relaxed',
  3: 'Polished',
  4: 'Dressy',
  5: 'Formal',
}

export const OCCASION_LABELS: Record<Occasion, string> = {
  everyday: 'Everyday',
  work: 'Work',
  date: 'Date',
  party: 'Party',
  event: 'Formal event',
  travel: 'Travel',
  weekend: 'Weekend',
}

/** How each occasion reads inside the sentence "A look for ___". */
export const OCCASION_PHRASES: Record<Occasion, string> = {
  everyday: 'every day',
  work: 'work',
  date: 'a date',
  party: 'a party',
  event: 'a formal event',
  travel: 'travel',
  weekend: 'the weekend',
}

export const SEASON_LABELS: Record<Season, string> = {
  spring: 'Spring',
  summer: 'Summer',
  fall: 'Fall',
  winter: 'Winter',
}

export const PATTERN_LABELS: Record<Pattern, string> = {
  solid: 'Solid',
  stripes: 'Stripes',
  dots: 'Dots',
  plaid: 'Plaid',
  floral: 'Floral',
  animal: 'Animal',
  graphic: 'Graphic',
}

export const COLOR_SWATCHES: Record<ColorName, string> = {
  black: '#1b1a19',
  charcoal: '#45433f',
  grey: '#9b9a96',
  white: '#ffffff',
  ivory: '#f4eddd',
  beige: '#dccdb4',
  camel: '#b98e5c',
  brown: '#6a4a33',
  navy: '#1f2c4d',
  denim: '#54749b',
  red: '#b5221f',
  burgundy: '#6d1a2b',
  coral: '#ec7763',
  orange: '#e0802b',
  mustard: '#c99a2b',
  yellow: '#ecd056',
  olive: '#6f7038',
  green: '#3b7a4e',
  teal: '#1e7a7a',
  blue: '#2f64c0',
  lavender: '#b7a6dc',
  purple: '#65388f',
  pink: '#e784ab',
  blush: '#efc5bb',
}

/** Who the app greets. */
/** "Black" from "black". */
export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** "a, b and c": the one place a list's "and" lives, for the Spanish dictionary later. */
export function joinWithAnd(list: string[]): string {
  if (list.length <= 1) return list[0] ?? ''
  return `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`
}

/** Who the app greets, in her language (Spanish for Marce, Portuguese for Silmara, on purpose). */
export const OWNER_NAME = profile.ownerName
export const GREETING = profile.greeting
export const GREETING_LANG = profile.lang

/** The same saying all day, a new one tomorrow. */
export function sayingOfTheDay(now = new Date()) {
  const start = new Date(now.getFullYear(), 0, 0)
  const day = Math.floor((now.getTime() - start.getTime()) / 86_400_000)
  return profile.sayings[day % profile.sayings.length]
}

/** "Whose closet is this?": the one-time pick on the main page (src/components/Picker.tsx). */
export const PICKER_LABELS = {
  kicker: 'Closet',
  title: 'Whose closet is this?',
  lead: 'Pick once. Your closet stays on this phone.',
  hello: (name: string) => `Hi, ${name}`,
  install: 'Once it opens, tap Share, then Add to Home Screen, so the app keeps your face and your closet.',
  open: 'Open my closet',
  back: 'Not you? Go back',
} as const

/** Words on the intro screen (the wardrobe that opens before the app). */
export const INTRO_LABELS = {
  kicker: `${profile.ownerName}’s`,
  title: 'Closet',
  tagline: 'Outfits from the clothes you already own.',
  withSound: 'Open with sound',
  quietly: 'Open quietly',
  skip: 'Skip',
  mute: 'Mute music',
  unmute: 'Play music',
} as const

/** The "How it works" video guide (the play button in the masthead). */
export const GUIDE_LABELS = {
  open: 'How it works',
  title: 'How it works',
  spanish: 'Español',
  english: 'English',
  language: 'Language',
  offline: 'The guide needs an internet connection. Everything else works without one.',
} as const

/** The Today's look card at the top of Looks. */
export const TODAY_LABELS = {
  side: 'Side A',
  kicker: "Today's look",
  wearing: 'Wearing today',
  woreIt: 'Wore it',
  another: 'Another',
  save: 'Save',
  saved: 'Saved',
  moreLooks: 'more looks',
  /** The pill above the list of looks (Jose, 2026-11-23). */
  onTheBoard: 'On the board',
} as const

/** A look's number on its round record label. */
export const TRACK_LABELS = {
  track: 'Track',
  name: (number: string) => `Track ${number}`,
} as const

/** The masthead's record: it opens her own Spotify playlist (Jose, 2026-11-24). */
export const MUSIC_LABELS = {
  open: 'Your music',
  title: 'Your music',
  intro: 'Your own Spotify playlist, one tap away. Change its songs in Spotify whenever you like.',
  paste: 'Spotify playlist link',
  placeholder: 'https://open.spotify.com/playlist/…',
  howTo: 'In Spotify: open your playlist, tap ⋯, then Share, then Copy link. Paste it here.',
  save: 'Save',
  cancel: 'Cancel',
  notSpotify: "That doesn't look like a Spotify link.",
  notKept: "This browser won't keep the link (private browsing?).",
  listen: 'Listen on Spotify',
  change: 'Change playlist',
  newWindow: '(opens Spotify)',
} as const

/** Framing a piece's photo (Marce, 2026-11-24): pinch and drag to pick just the top or the pants. */
export const FRAME_LABELS = {
  title: 'Frame it',
  hint: 'Pinch to zoom, drag to move. What sits in the frame is what your cards show.',
  zoom: 'Zoom',
  done: 'Use this',
  cancel: 'Cancel',
  reframe: 'Frame',
  samePhoto: 'Same photo, next piece',
  samePhotoHint: 'Frame another piece from the photo you just used.',
  preparing: 'Preparing your photo…',
} as const

/** The backup reminder and the Backup section's last-backup line. */
export const BACKUP_LABELS = {
  today: 'Last backup today',
  yesterday: 'Last backup yesterday',
  on: (date: string) => `Last backup on ${date}`,
  none: 'No backup from this device yet.',
  noteNone: 'No backup yet.',
  noteNoneBody: 'Your closet lives only on this device. Save a copy, in case it is lost or cleared.',
  noteStaleBody: 'Your closet has grown since. Save a fresh copy, in case this device is lost or cleared.',
  backUpNow: 'Back up now',
  unsure: "If no file was saved, tap Back up again.",
} as const

/** The bar offered when a new version arrives while a form is open. */
export const UPDATE_LABELS = {
  ready: 'A new version of Closet is ready.',
  update: 'Update',
} as const

/** Photos of her wearing looks: the Lookbook's "On me" tab and the "On you" prints (Marce, 2026-11-24). */
export const ON_ME_LABELS = {
  tab: 'On me',
  add: 'Add a photo of you',
  newTitle: 'A photo of you',
  editTitle: 'Your photo',
  pickPhoto: 'Pick a photo of you wearing a look',
  pickHint: 'A full-length mirror photo works best. Old photos are fine: they never count as worn.',
  change: 'Change',
  wearingTitle: 'What are you wearing?',
  wearingHint: 'Tap the pieces from your closet you have on.',
  notInCloset: 'Not in your closet yet? Frame it from this photo',
  backToPhoto: 'Back to your photo',
  verdictTitle: 'How does it look on you?',
  fits: 'Fits me',
  off: 'Not on me',
  whatsOff: "What's off?",
  combination: 'The combination',
  whatsOffHint: 'Looks with what you pick here move far down. They can still show up, and building around a piece always works.',
  noVerdict: 'No verdict yet',
  wearingToday: "I'm wearing it today",
  wearingTodayHint: 'Logs it as worn today. Leave it off for older photos.',
  save: 'Save photo',
  saveChanges: 'Save changes',
  delete: 'Delete photo',
  confirmDelete: 'Tap again to delete',
  needPhoto: 'Add a photo of you first.',
  needPiece: 'Tap at least one piece you have on.',
  needWhatsOff: "Tap what's off: a piece, or the combination.",
  cannotSave: "That photo couldn't be saved. Your phone may be out of space; try again.",
  photo: 'Photo',
  cannotOpen: "That photo couldn't be opened here. Try a JPEG or PNG.",
  onYou: 'On you',
  onYouCount: (count: number) => `On you · ${count} ${count === 1 ? 'photo' : 'photos'}`,
  close: 'Close',
  emptyTitle: 'No photos of you yet',
  empty: 'Add photos of you wearing your looks and tag the pieces. Say if it fits you, and the suggestions learn what looks good on you.',
  intro: 'Tap a photo to change its pieces or its verdict.',
} as const

/**
 * "Closet for Claude" (Jose, 2026-12-14): the file she adds to her own Claude, and the box that
 * saves a look her Claude wrote. The file's words are written to Claude, in English.
 */
export const CLAUDE_LABELS = {
  section: 'Ask your Claude',
  sectionBody:
    'Save your closet as a file for your own Claude, then ask it what to wear. When it writes a look you like, add it here.',
  privacy: 'The file holds the photos of your pieces. It leaves this device only when you send it.',
  makeFile: 'Closet for Claude',
  making: 'Making the file…',
  ready: 'Your file is ready.',
  share: 'Save or share the file',
  made: 'File saved. Add it to your Claude project.',
  madeUnsure: 'If no file was saved, tap "Save or share the file" again.',
  missingPhotos: (count: number) =>
    `${count} ${count === 1 ? 'photo' : 'photos'} couldn't be read, so ${count === 1 ? 'that piece is' : 'those pieces are'} listed without a photo.`,
  failed: "The file couldn't be made. Try again.",
  addLook: 'Add a look from Claude',
  sheetTitle: 'A look from Claude',
  pasteLabel: 'Paste what Claude wrote',
  pasteHint: 'The look with its piece codes, like P-1A2B3C. Everything else is ignored.',
  nameLabel: 'Name',
  namePlaceholder: 'Look from Claude',
  found: (count: number) => `${count} ${count === 1 ? 'piece' : 'pieces'} from your closet`,
  unknown: (codes: string) =>
    `Not in your closet: ${codes}. Claude may have an older file, or made it up; those are left out.`,
  needTwo: 'A look needs at least two of your pieces.',
  already: 'This look is already in your lookbook.',
  save: 'Save look',
  saved: 'Saved to your lookbook.',
  // In the file, for Claude.
  fileTitle: (owner: string) => `${owner}'s closet`,
  fileMade: (date: string, pieces: number, looks: number) =>
    `Made by her Closet app on ${date} · ${pieces} ${pieces === 1 ? 'piece' : 'pieces'} · ${looks} saved ${looks === 1 ? 'look' : 'looks'}`,
  forClaude: 'For Claude',
  fileRules: (owner: string, date: string) => [
    `This is ${owner}'s own closet: every piece she has added to her Closet app, with a photo of each. Look at the photos; they show more than the tags.`,
    `Suggest outfits only from these pieces. Never suggest buying anything, and never add a piece that isn't in this file.`,
    `Each piece has a code like P-1A2B3C. When she likes a look, write it on its own like the example below, so she can paste it into the app's "Add a look from Claude". Use the real codes from this file.`,
    `This file is a snapshot from ${date}. If she mentions a piece that isn't here, she may have added it since: ask her to make a new file.`,
  ],
  fileExample: ['Name: Rainy Tuesday', 'P-1A2B3C, P-4D5E6F, P-7A8B9C'],
  filePieces: 'Pieces',
  fileLooks: 'Saved looks',
  fileNoLooks: 'No saved looks yet.',
  fieldColors: 'Colors',
  fieldPattern: 'Pattern',
  fieldFabric: 'Fabric',
  fieldDressiness: (level: number, word: string) => `Dressiness ${level} of 5 (${word})`,
  fieldSeasons: 'Seasons',
  fieldOccasions: 'Occasions',
  fieldTags: 'Tags',
  any: 'any',
  favorite: 'Favorite',
  rated: (stars: number) => `rated ${stars} of 5`,
  noPhoto: 'No photo',
  fileName: (prefix: string, day: string) => `${prefix}-for-claude-${day}.pdf`,
} as const
