// ============================================================
// The mixing desk's page: the mix it plays, and the three drills it offers
// ============================================================
//
// TRANSLATOR NOTE. The Desk is a row of the Ear Lab's Color station: a mixing
// desk, the table of sliders a sound engineer works at. Its three drills ask
// about one mix, called the source: the newest of the singer's songs that
// Karaoke split into its parts, or, with none, the house loop, a few bars the
// app plays itself ("the house" is the app, as a house band is a club's own).
// Opening the page prepares the source once: a song's parts are opened, then
// mixed again (rendered) a few seconds long. The page then offers the drills,
// a tile each: Color, Weight and Critique.
//
// The drills' words are in desk-drills.messages.ts, and their names in
// src/lib/ear/desk.messages.ts with the bench's in drills.messages.ts there.
// `{reading}` is a drill's last reading as this page writes it, "3.3 dB" or
// `unmeasured`, and `{rating}` a rating as the Field Book writes one, "rating
// 1012" or "unrated" (field-book.messages.ts).

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── Under the title ──
  // What the page is: its title is the Desk's own name. Small letters.
  underTitle: 'the mixing desk',

  // ── What Merc says of the source ──
  // While it is prepared, with nothing yet to say of how far it is:
  rendering: 'Rendering the desk’s source…',
  // And with a song: `{step}` is what is being done now and `{pct}` how much
  // is, "Rendering the desk’s source: opening the vocal · 24%". The steps that
  // open the song's parts are in song-reading.messages.ts; the last one is the
  // next message.
  renderingAt: 'Rendering the desk’s source: {step} · {pct}%',
  mixing: 'rendering the mix',
  // It is there. `{source}` is the song by its name, or the next message.
  ready: 'On {source}: three drills, each on its own plate.',
  houseLoop: 'the house loop',
  // It could not be prepared.
  failed: 'The desk could not render its source.',

  // ── The three drills' tiles ──
  // Under a drill's name: what it asks, in a few words, and how the singer
  // stands in it. A render is the mix as the desk plays it. Small letters.
  colorTile: 'which band was boosted · {reading}',
  weightTile: 'which render is heavier · {reading}',
  critiqueTile: 'name the fault · {rating}',
  // The first two before their first run.
  unmeasured: 'unmeasured',

  // ── Under the tiles, on a wide screen ──
  // The app brings no recordings of faulty mixes with it: it makes each one as
  // it is asked, on the device in hand.
  note: 'Every trial is a slice of the source rendered through the fault under test, on this device, with nothing prerecorded. The desk reads on its own plate.',
} as const

export type DeskViewMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   underTitle    between the back button and the "?": 248 px of Inter 500 at
 *                 13 px (6.48 px a character)
 *   colorTile, weightTile, critiqueTile
 *                 under a drill's name, on one line of its tile: 244 px of
 *                 Inter 500 at 14 px (6.97), 34 drawn. `{reading}` takes 7 of
 *                 them ("24.0 dB") and `{rating}` 11 ("rating 1012"). A longer
 *                 line takes a second row and the tile grows with it, as the
 *                 first two do in English until they have a reading
 *
 * As written `{reading}` counts 9 and `{rating}` 8, so the first two are 36 and
 * the third 31.
 */
const BUDGETS = {
  underTitle: 38,
  colorTile: 36,
  weightTile: 36,
  critiqueTile: 31,
} as const

export const DESK_VIEW = /* @__PURE__ */ defineCopy(
  'i18n:ear-desk-view',
  EN,
  {
    es: () => import('./desk-view.messages.es'),
    de: () => import('./desk-view.messages.de'),
    fr: () => import('./desk-view.messages.fr'),
    it: () => import('./desk-view.messages.it'),
    hr: () => import('./desk-view.messages.hr'),
  },
  { budgets: BUDGETS },
)
