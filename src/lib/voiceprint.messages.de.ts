// ============================================================
// A voiceprint: its readings, its picture and its link, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md,
// section 4.9). The line of changes is as short as a headline, `Seit 5. Okt.:
// Umfang 24 auf 26 Halbtöne`: with `dem` and `von` in their places the longest
// one is wider than the picture. A type of voice stands behind its noun,
// `Stimmlage Tenor`, because `{type}` has to be a word by itself.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { VoiceprintMessages } from './voiceprint.messages'

export const MESSAGES = registerCatalog('i18n:voiceprint.de', {
  // ── The readings ──
  reading: select({
    range: 'Stimmumfang',
    accuracy: 'Genauigkeit',
    steadiness: 'Stabilität',
  }),
  notes: '{low} bis {high}',

  // ── Painted on the picture ──
  spans: plural({
    one: 'Stimmumfang · {n} Halbton',
    other: 'Stimmumfang · {n} Halbtöne',
  }),
  scoreIs: select({
    accuracy: 'Genauigkeit {score}',
    steadiness: 'Stabilität {score}',
  }),
  bassBaritone: 'Bassbariton',
  like: 'wie {singer}',
  yourTwin: 'dein Stimmzwilling',
  typeRange: 'Stimmlage {type}',

  // ── What changed since the last time ──
  since: 'Seit {date}: {changes}',
  sameAsLast: 'Heute ähnlich wie am {date}',
  spanMoved: plural({
    one: 'Umfang {before} auf {n} Halbton',
    other: 'Umfang {before} auf {n} Halbtöne',
  }),
  scoreMoved: select({
    accuracy: 'Genauigkeit {before} auf {now}',
    steadiness: 'Stabilität {before} auf {now}',
  }),
  similar: select({
    span: 'Umfang ähnlich',
    accuracy: 'Genauigkeit ähnlich',
    steadiness: 'Stabilität ähnlich',
  }),

  // ── Sending it ──
  title: 'Mein Stimmabdruck',
  mapped: 'So sieht meine Stimme aus: {link}',
  isMyTwin: '{singer} ist mein Stimmzwilling: {link}',
  linkCopied:
    'Link kopiert. Füg ihn ein, wo du magst: Dort erscheint deine\u00a0Karte.',
  twinLinkCopied:
    'Link kopiert. Füg ihn ein, wo du magst: Dort erscheint dein\u00a0Stimmzwilling.',
  linkNotCopied: 'Der Link konnte hier nicht kopiert werden.',
} satisfies Translation<VoiceprintMessages>)
