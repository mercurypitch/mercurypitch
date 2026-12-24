// ============================================================
// The desk's strips of glass, to a screen reader, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// A strip of the desk is a `Kanal`, and a render a `Fassung`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LitDeskMessages } from './lit-desk.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-lit-desk.de',
  {
    equalizer: 'EQ',

    // ── The instrument's name, to a screen reader ──
    atRest: plural({
      one: '{n} Kanal am Mischpult, unbewegt',
      other: '{n} Kanäle am Mischpult, unbewegt',
    }),
    playing: plural({
      one: '{n} Kanal am Mischpult, der Mix läuft',
      other: '{n} Kanäle am Mischpult, der Mix läuft',
    }),
    renderPlaying: select({
      first: '2 Kanäle am Mischpult, die erste Fassung läuft',
      second: '2 Kanäle am Mischpult, die zweite Fassung läuft',
    }),
    told: plural({
      one: '{n} Kanal am Mischpult: {answer}',
      other: '{n} Kanäle am Mischpult: {answer}',
    }),
    toldWithLift: plural({
      one: '{n} Kanal am Mischpult: {answer}, {lift}',
      other: '{n} Kanäle am Mischpult: {answer}, {lift}',
    }),
  } satisfies Translation<LitDeskMessages>,
  { sameAsEnglish: ['equalizer'] },
)
