// ============================================================
// A voiceprint: its readings, its picture and its link, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md,
// section 4.9). No article stands before a day, since it would change before 8
// and 11 (section 5), so the line of changes opens "5 ott - oggi: estensione da
// 24 a 26 semitoni", with the hyphen between two days that section 5 has. A
// type of voice stands behind `da`, "estensione da Tenore", which needs no
// article and no ending.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { VoiceprintMessages } from './voiceprint.messages'

export const MESSAGES = registerCatalog('i18n:voiceprint.it', {
  // ── The readings ──
  reading: select({
    range: 'Estensione',
    accuracy: 'Precisione',
    steadiness: 'Stabilità',
  }),
  notes: 'Da {low} a {high}',

  // ── Painted on the picture ──
  spans: plural({
    one: 'Estensione · {n}\u00a0semitono',
    many: 'Estensione · {n}\u00a0semitoni',
    other: 'Estensione · {n}\u00a0semitoni',
  }),
  scoreIs: select({
    accuracy: 'Precisione {score}',
    steadiness: 'Stabilità {score}',
  }),
  bassBaritone: 'Basso-\u2060baritono',
  like: 'come {singer}',
  yourTwin: 'la tua voce gemella',
  typeRange: 'estensione da {type}',

  // ── What changed since the last time ──
  since: '{date} - oggi: {changes}',
  sameAsLast: 'Oggi più o meno come l’ultima volta ({date})',
  spanMoved: plural({
    one: 'estensione da {before} a {n}\u00a0semitono',
    many: 'estensione da {before} a {n}\u00a0semitoni',
    other: 'estensione da {before} a {n}\u00a0semitoni',
  }),
  scoreMoved: select({
    accuracy: 'precisione da {before} a {now}',
    steadiness: 'stabilità da {before} a {now}',
  }),
  similar: select({
    span: 'estensione simile',
    accuracy: 'precisione simile',
    steadiness: 'stabilità simile',
  }),

  // ── Sending it ──
  title: 'La mia impronta vocale',
  mapped: 'Ecco com’è fatta la mia voce: {link}',
  isMyTwin: 'La mia voce gemella è {singer}: {link}',
  linkCopied: 'Link copiato. Incollalo dove vuoi: mostra la tua\u00a0scheda.',
  twinLinkCopied:
    'Link copiato. Incollalo dove vuoi: mostra la tua voce\u00a0gemella.',
  linkNotCopied: 'Qui il link non si è copiato.',
} satisfies Translation<VoiceprintMessages>)
