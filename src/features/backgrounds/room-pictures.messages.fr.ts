// ============================================================
// The rooms' pictures, in French (fr-FR): choosing the one behind the singer
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). What
// is chosen and included is `le décor`, so `Choisi` and `Inclus` agree with it.
// A line under a picture has no verb.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { RoomPicturesMessages } from './room-pictures.messages'

export const MESSAGES = registerCatalog('i18n:room-pictures.fr', {
  choose: select({
    karaoke: 'Choisis ta scène de karaoké',
    ear: 'Choisis ta salle de l’Ear\u00a0Lab',
    sing: 'Choisis ta salle de chant',
    piano: 'Choisis ta salle de piano',
    guitar: 'Choisis ta salle de guitare',
  }),
  available: 'Décors disponibles',

  // ── On a card ──
  selected: 'Choisi',
  line: select({
    'karaoke-theatre': 'Scène incluse',
    'karaoke-tokyo-cyber': 'Néons luisants de pluie, au troisième\u00a0étage',
    'karaoke-broadway-theater': 'Un cadre de scène doré et une salle\u00a0vide',
    'ear-regulator-room':
      'Un atelier d’horlogerie le soir, une lampe sur\u00a0l’établi',
    'ear-glasshouse-bench':
      'Le même établi, le matin, dans une serre\u00a0victorienne',
    'sing-retro-analog-studio':
      'Une régie en noyer, la table de mixage sous une\u00a0lampe',
    'sing-rehearsal-attic':
      'Poutres de chêne, piano droit, lampe en laiton, la\u00a0nuit',
    'sing-choir-room':
      'Des gradins vides le soir, une lampe près du\u00a0pupitre',
    'piano-afterglow':
      'L’heure bleue autour d’un piano à queue de\u00a0concert',
    'piano-morning-conservatory':
      'Une chaude lumière du jour pour s’entraîner sans\u00a0hâte',
    'piano-nocturne-studio':
      'Un studio bleu nuit, fait pour jouer doucement le\u00a0soir',
    'piano-brick-practice-loft':
      'Un loft de répétition aux tons chauds de\u00a0brique',
    'piano-quiet-music-library':
      'Une salle d’étude pleine de livres, dans la lueur du\u00a0soir',
    'piano-ambient-led-studio':
      'Un studio sombre aux couleurs qui changent\u00a0lentement',
    'velvet-rehearsal': 'Lampes ambrées, rideaux\u00a0tirés',
    // `Les lampes de l’ampli` are its valves.
    'valve-corner': 'Les lampes chaudes de l’ampli, des baffles\u00a0empilés',
    'blue-hour-roof': 'Le crépuscule sur la ville, en plein\u00a0air',
    'daylight-loft': 'Fenêtres claires, parquet\u00a0nu',
    'guitar-midnight-canyon':
      'La roche du désert, un ampli et le ciel\u00a0nocturne',
  }),
  included: 'Inclus',

  // ── After a press on a card ──
  preparingStage: 'Préparation de ta\u00a0scène…',
  preparingRoom: 'Préparation de ta\u00a0salle…',
  notSelected: 'Ce décor n’a pas pu être choisi.\u00a0Réessaie.',
} satisfies Translation<RoomPicturesMessages>)
