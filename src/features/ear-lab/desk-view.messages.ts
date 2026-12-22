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
  // It could not be prepared, and the browser gave no reason.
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
  // "With nothing bundled" says that the app brings no recordings of faulty
  // mixes with it: it makes each one as it is asked.
  note: 'Every trial is a slice of the source rendered through the fault under test, in the browser, with nothing bundled. The desk reads on its own plate.',
} as const

export type DeskViewMessages = typeof EN

export const DESK_VIEW = /* @__PURE__ */ defineCopy('i18n:ear-desk-view', EN)
