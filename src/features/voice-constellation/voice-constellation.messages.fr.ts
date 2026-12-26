// ============================================================
// Voice Constellation, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
//
// A famous singer is a `voix célèbre`, never a Legend. A name (`{name}`) and
// the voice types (`{voices}`) stand after a colon, so that nothing before
// them changes with their first letter.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { VoiceConstellationMessages } from './voice-constellation.messages'

export const MESSAGES = registerCatalog('i18n:constellation.fr', {
  // ── The top of the page ──
  journey: 'Tes empreintes vocales gardées',
  title: 'Regarde où ta voix s’est posée',
  lede: 'Chaque empreinte vocale peut dévoiler une voix célèbre proche de la tienne. Ta dernière voix jumelle brille maintenant, et les précédentes restent dévoilées. Toutes les autres gardent ici leur\u00a0mystère.',

  // ── The panel under it: where the voice is now ──
  status: 'Où en est ta constellation',
  latest: 'Dernière empreinte vocale',
  noMatch: 'Pas encore de voix\u00a0jumelle',
  rangeStory: plural({
    one: 'Ta dernière tessiture mesurée ({range}) recoupe ce grand type de voix\u00a0: {voices}. C’est un repère pour explorer, pas un diagnostic ni un\u00a0classement.',
    many: 'Ta dernière tessiture mesurée ({range}) recoupe ces grands types de voix\u00a0: {voices}. Ce sont des repères pour explorer, pas un diagnostic ni un\u00a0classement.',
    other:
      'Ta dernière tessiture mesurée ({range}) recoupe ces grands types de voix\u00a0: {voices}. Ce sont des repères pour explorer, pas un diagnostic ni un\u00a0classement.',
  }),
  rangeNone:
    'Les types de voix ci-dessous sont de grands repères pour explorer, pas un diagnostic ni un\u00a0classement.',
  savedMatches: plural({
    one: 'voix jumelle gardée',
    many: 'de voix jumelles gardées',
    other: 'voix jumelles gardées',
  }),
  waiting: select({
    loading: 'Lecture de l’historique…',
    error: 'Historique indisponible',
  }),
  waitingText: select({
    loading:
      'Tes portraits dévoilés s’afficheront quand l’historique de ce compte sera\u00a0prêt.',
    error:
      'Aucun portrait n’est dévoilé tant que l’historique ne peut pas être\u00a0vérifié.',
  }),

  // ── Notices over the map ──
  restoring: 'Chargement de tes voix jumelles…',
  failedLead: 'Tes voix jumelles n’ont pas pu être chargées.',
  failedText:
    'La constellation est toujours là, en entier. Chaque portrait reste caché jusqu’à ce que ton historique soit\u00a0disponible.',
  tryAgain: 'Réessayer',
  emptyLead: 'Ta constellation t’attend.',
  emptyText:
    'Mesure ta voix dans Voice\u00a0Mirror pour dévoiler ta première voix\u00a0jumelle.',
  makeVoiceprint: 'Créer une empreinte vocale',

  // ── The map ──
  lowToHigh: 'Du grave à l’aigu',
  map: 'Ta constellation de voix',
  mapKey: 'Le sens des couleurs',
  key: select({ current: 'Actuelle', past: 'Passée', mystery: 'Mystère' }),
  bandRange: '{range} · à titre indicatif',

  // ── A singer's card on the map ──
  // `Voix jumelle actuelle` is wider than the pill.
  state: select({
    current: 'Voix jumelle',
    past: 'Voix jumelle passée',
    unmatched: 'Portrait mystère',
    loading: 'Vérification…',
    error: 'Indisponible',
  }),
  portrait: select({
    current: '{name}, voix jumelle actuelle',
    past: '{name}, voix jumelle passée',
  }),
  matched: 'Dévoilé le {date}',
  hidden: select({
    unmatched: 'Se dévoile avec un résultat de Voice\u00a0Mirror.',
    loading: 'Vérification de tes voix jumelles.',
    error: 'Historique indisponible.',
  }),
  openPortrait: 'Ouvrir les détails du portrait\u00a0: {name}',

  // ── A portrait's details, over the page ──
  caricature:
    'Caricature dessinée dans le ciel étoilé de Mercury Pitch\u00a0: {name}',
  closeDetails: 'Fermer les détails du portrait',
  matchStory: select({
    current: 'C’est ta dernière voix jumelle, trouvée par Voice\u00a0Mirror.',
    past: 'Ce portrait reste dévoilé grâce à un résultat précédent de Voice\u00a0Mirror.',
  }),
  neighborhood: 'Famille de voix',
  referenceRange: 'Tessiture de référence',
  broadGuide: 'À titre indicatif',
  revealed: 'Dévoilé le',
  placed:
    'Mercury Pitch place cette voix célèbre dans une famille large\u00a0: {voice}. Le type de voix est un repère pour jouer, pas la tessiture mesurée de cette\u00a0voix.',
  browse: 'Feuilleter les portraits dévoilés',
  previous: 'Précédent',
  position: plural({
    one: 'Portrait {position} sur\u00a0{n}',
    many: 'Portrait {position} sur\u00a0{n}',
    other: 'Portrait {position} sur\u00a0{n}',
  }),
  next: 'Suivant',
  makeAnother: 'Créer une autre empreinte vocale',
  openingMirror: 'Ouverture de Voice\u00a0Mirror…',

  // ── Matches with a singer the map no longer has ──
  olderEyebrow: 'Hors de cette édition',
  older: 'Voix jumelles d’éditions précédentes',
  olderText: plural({
    one: 'Ces noms font partie de ton historique, mais pas de l’édition actuelle, qui compte {n}\u00a0voix\u00a0célèbre.',
    many: 'Ces noms font partie de ton historique, mais pas de l’édition actuelle, qui compte {n} de voix\u00a0célèbres.',
    other:
      'Ces noms font partie de ton historique, mais pas de l’édition actuelle, qui compte {n}\u00a0voix\u00a0célèbres.',
  }),
  olderState: select({
    current: 'Voix jumelle actuelle',
    past: 'Voix jumelle passée',
  }),

  // ── The gallery on the website, where every portrait is open ──
  galleryEyebrow: 'La galerie publique des voix\u00a0célèbres',
  gallery: 'Envie de voir les visages encore dans l’ombre\u00a0?',
  galleryText:
    'Explore tous les portraits et découvre comment Voice\u00a0Mirror fait d’une tessiture mesurée un repère pour\u00a0jouer.',
  galleryLink: 'Voir toute la galerie',
  privacy:
    'Les portraits mystère ne sont pas chargés dans cette vue. C’est ton historique de Voice\u00a0Mirror qui décide de ce qui est dévoilé, pas une nouvelle\u00a0supposition.',
} satisfies Translation<VoiceConstellationMessages>)
