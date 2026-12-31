// ============================================================
// Settings, Karaoke, the messages: the Karaoke room's settings
// ============================================================
//
// TRANSLATOR NOTE. The Karaoke room keeps its options behind its own gear;
// these are the few a singer may look for in Settings instead: how big the
// lyrics are (the sizes' names come from elsewhere), whether the next song
// follows, whether a song keeps playing behind other apps, and whether the
// lyrics stay in a small window over other apps. "Lyrics" are the song's
// words on the screen. The last group is Mercury Sing, which finds a song
// by the singer singing a bit of it: the room reads each song's singing
// ahead of time, so a search by singing finds it. It reads while the singer
// has the room open and no song plays; leaving the room stops it.
//
// Each switch's name is its row's label, said again for a screen reader.
// `lyricsWindowLineIos` is said on an iPhone or iPad, where the window
// opens only for a song that keeps playing in the background;
// `lyricsWindowLine` on Android.
//
// Kept in English in every language (sameAsEnglish): `mercurySing`, the
// name of the app's search by singing.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── Lyrics ──
  lyrics: 'Lyrics',
  // The sizes' list, for a screen reader.
  lyricsSize: 'Lyrics size',

  // ── Playback ──
  playback: 'Playback',
  playNext: 'Play the next song automatically',
  playNextLine: 'When a song ends, the next one in the list starts',
  background: 'Keep playing in the background',
  backgroundLine: 'The song carries on when you switch apps or lock the screen',
  lyricsWindow: 'Show lyrics in a small window',
  lyricsWindowLineIos:
    'With the song playing in the background, the lyrics stay in a corner of the screen when you leave the app',
  lyricsWindowLine:
    'When you leave the app during a song, the lyrics stay in a corner of the screen',

  // ── Mercury Sing ──
  mercurySing: 'Mercury Sing',
  findReady: 'Get songs ready to find by singing',
  findReadyLine:
    "Reads each song's singing while the Karaoke room is open and nothing plays. Off, a song is ready once you turn its notes on.",
} as const

export type KaraokeSettingsMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: a slot's width over the wider of an English and a
 * Spanish sample's average advance in its font.
 *
 *   group titles  322 px of Inter 500 at 11 px in capitals, 0.04 em apart
 *                 (7.15 px a character)
 *   switch rows   the label's box beside its switch, 257 px of Inter 400 at
 *                 15 px (7.41); "Get songs ready to find by singing" fills
 *                 it. A longer label wraps under itself
 */
const BUDGETS = {
  lyrics: 45,
  playback: 45,
  mercurySing: 45,
  playNext: 34,
  background: 34,
  lyricsWindow: 34,
  findReady: 34,
} as const

export const KARAOKE_SETTINGS = /* @__PURE__ */ defineCopy(
  'i18n:karaoke-settings',
  EN,
  {
    es: () => import('./karaoke-settings.messages.es'),
    de: () => import('./karaoke-settings.messages.de'),
    fr: () => import('./karaoke-settings.messages.fr'),
    it: () => import('./karaoke-settings.messages.it'),
    hr: () => import('./karaoke-settings.messages.hr'),
  },
  { budgets: BUDGETS },
)
