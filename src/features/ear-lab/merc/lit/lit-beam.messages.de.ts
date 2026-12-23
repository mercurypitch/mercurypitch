// ============================================================
// The beam's words, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// The beam is a `Waage` with two `Schalen`. A pan's name is short for the
// note it holds: `Erster` is `erster Ton`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitBeamMessages } from './lit-beam.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-beam.de', {
  level: 'Eine Waage mit zwei Schalen, im Gleichgewicht',
  sounding: select({
    first: 'Eine Waage mit zwei Schalen, der erste Ton klingt',
    second: 'Eine Waage mit zwei Schalen, der zweite Ton klingt',
  }),
  tipped: select({
    first: 'Eine Waage, zum ersten Ton geneigt: {leaning}; {other}',
    second: 'Eine Waage, zum zweiten Ton geneigt: {leaning}; {other}',
  }),
  tippedAlone: select({
    first: 'Eine Waage, zum ersten Ton geneigt: {leaning}',
    second: 'Eine Waage, zum zweiten Ton geneigt: {leaning}',
  }),
  pan: select({ first: 'Erster', second: 'Zweiter' }),
} satisfies Translation<LitBeamMessages>)
