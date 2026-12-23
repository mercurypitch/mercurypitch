// ============================================================
// The Grid's words, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// A click lies `daneben`, comes `zu früh` or `zu spät`, and by how much is its
// `Versatz`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { GridDrillMessages } from './grid-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-grid-drill.de', {
  // ── On its "?" sheet ──
  measures: '{faculty} · Millisekunden',
  description:
    'Sechs Klicks auf einem völlig gleichmäßigen Raster. Einer der letzten vier kommt etwas zu früh oder zu spät. Sag, welcher. Der Versatz schrumpft bis zum kleinsten, den dein Gehör noch bemerkt, in Millisekunden. Hier hörst du nur und tippst nie, also steckt der Weg durch dein Gerät, hin und zurück, nicht in dieser Zahl.',

  // ── Before the first question ──
  prompt:
    'Sechs Klicks auf einem gleichmäßigen Raster. Einer der letzten vier kommt zu früh oder zu spät.',

  // ── The answer is due ──
  question:
    'Welcher Klick lag daneben: der dritte, vierte, fünfte oder sechste?',
  padsName: 'Welcher Klick lag daneben?',
  // The number over the rod: `Sechster` is wider than a pad.
  pad: select({ third: '3.', fourth: '4.', fifth: '5.', sixth: '6.' }),

  // ── The staircase's level ──
  caption: 'Versatz',

  // ── The verdict, said over the stage ──
  right: select({
    'third-early': 'Richtig. Der dritte Klick kam {offset} zu früh.',
    'third-late': 'Richtig. Der dritte Klick kam {offset} zu spät.',
    'fourth-early': 'Richtig. Der vierte Klick kam {offset} zu früh.',
    'fourth-late': 'Richtig. Der vierte Klick kam {offset} zu spät.',
    'fifth-early': 'Richtig. Der fünfte Klick kam {offset} zu früh.',
    'fifth-late': 'Richtig. Der fünfte Klick kam {offset} zu spät.',
    'sixth-early': 'Richtig. Der sechste Klick kam {offset} zu früh.',
    'sixth-late': 'Richtig. Der sechste Klick kam {offset} zu spät.',
  }),
  wrong: select({
    'third-early':
      'Es war der dritte, {offset} zu früh. Der Versatz wird größer.',
    'third-late':
      'Es war der dritte, {offset} zu spät. Der Versatz wird größer.',
    'fourth-early':
      'Es war der vierte, {offset} zu früh. Der Versatz wird größer.',
    'fourth-late':
      'Es war der vierte, {offset} zu spät. Der Versatz wird größer.',
    'fifth-early':
      'Es war der fünfte, {offset} zu früh. Der Versatz wird größer.',
    'fifth-late':
      'Es war der fünfte, {offset} zu spät. Der Versatz wird größer.',
    'sixth-early':
      'Es war der sechste, {offset} zu früh. Der Versatz wird größer.',
    'sixth-late':
      'Es war der sechste, {offset} zu spät. Der Versatz wird größer.',
  }),

  // ── Under the pads that begin a run ──
  clickNow: 'Klick: {voice} bei {volume} (im Raum zu ändern)',
} satisfies Translation<GridDrillMessages>)
