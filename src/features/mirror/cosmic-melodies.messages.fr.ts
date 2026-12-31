// ============================================================
// Sing the Universe, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md,
// section 4.9). `Univers` has its capital, as French astronomers write the one
// they measure. The note keeps the app's name, `B♭`, and `la note` its
// pronoun, `Tiens-la` (section 5).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { CosmicMessages } from './cosmic-melodies.messages'

export const MESSAGES = registerCatalog('i18n:cosmic.fr', {
  // ── The three to pick from ──
  title: 'Chante l’Univers',
  lede: 'De courtes mélodies tirées de vraies données du cosmos, adaptées à ta tessiture. Écoute, puis chante à ton\u00a0tour.',
  melody: select({
    orion: 'Le lever d’Orion',
    'pulsar-clock': 'L’horloge à pulsars',
    perseus: 'La note de Persée',
  }),
  blurb: select({
    orion:
      'La ceinture et les épaules d’Orion, chantées selon leur déclinaison\u00a0: un demi-ton par degré de\u00a0ciel.',
    'pulsar-clock':
      'Cinq pulsars célèbres\u00a0: la fréquence de rotation de chacun, transposée d’octave en octave jusqu’à ta\u00a0voix.',
    perseus:
      'La note la plus grave observée dans l’Univers\u00a0: le trou noir de l’amas de Persée fredonne un B♭. Tiens-la, 57\u00a0octaves plus\u00a0haut.',
  }),
  source: select({
    orion: 'Positions des étoiles\u00a0: ESA Gaia\u00a0/\u00a0Hipparcos',
    'pulsar-clock': 'Rotations\u00a0: catalogue de pulsars de\u00a0l’ATNF',
    perseus: 'Télescope à rayons X Chandra de la NASA\u00a0(2003)',
  }),
  back: select({
    results: 'Retour aux résultats',
    mirror: 'Retour à Voice Mirror',
  }),
  noMic:
    'Le micro n’a pas pu s’ouvrir. Vérifie dans le navigateur que le micro est autorisé, puis\u00a0réessaie.',

  // ── Singing one ──
  noteOf: 'Note {n} sur {all}\u00a0: {note} (octave de ton\u00a0choix)',

  // ── The score ──
  share: 'Partager',
  copyHint: 'Copier l’image de la carte dans le presse-papiers',
  another: 'En chanter une autre',
  done: 'Terminé',
} satisfies Translation<CosmicMessages>)
