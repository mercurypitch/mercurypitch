// ============================================================
// The Field Book's page, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// What a song holds: `notes longues` (landings), `phrases` and `mouvements de
// fondamentale` (root motions).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { FieldBookMessages } from './field-book.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-field-book.fr',
  {
    // ── The page's head ──
    name: 'Carnet de terrain',
    underTitle: 'le carnet de terrain',
    key: 'Tonalité',
    keyReading: 'analyse en cours',

    // ── What Merc says of the song ──
    noSong:
      'Aucune chanson n’est ouverte. Choisis-\u2060en une dans le carnet de terrain, sur\u00a0l’établi.',
    opening: 'Ouverture de la chanson…',
    reading: 'Analyse de la chanson\u00a0: {step} · {pct}\u00a0%',
    found: '{key}\u00a0: {landings}, {phrases} et {rootMotions}.',
    read: 'Analyse terminée.',

    // ── The three drills' tiles ──
    // The third says `mouvements` alone: it has no room for `de fondamentale`,
    // which Merc's line over it has.
    landingsTile: plural({
      one: '{n} note longue · {rating}',
      many: '{n} de notes longues · {rating}',
      other: '{n} notes longues · {rating}',
    }),
    phrasesTile: plural({
      one: '{n} phrase · {rating}',
      many: '{n} de phrases · {rating}',
      other: '{n} phrases · {rating}',
    }),
    rootMotionsTile: plural({
      one: '{n} mouvement · {rating}',
      many: '{n} de mouvements · {rating}',
      other: '{n} mouvements · {rating}',
    }),
    noneTile: 'rien trouvé · {rating}',
    unreadTile: 'une fois la chanson analysée',
    rated: 'cote {rating}',
    unrated: 'sans cote',
  } satisfies Translation<FieldBookMessages>,
  { sameAsEnglish: ['phrasesTile'] },
)
