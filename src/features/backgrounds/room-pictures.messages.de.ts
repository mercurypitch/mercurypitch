// ============================================================
// The rooms' pictures, in German (de-DE): choosing the one behind the singer
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// Each line under a room takes two lines of its card at 390 px, and at 320.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { RoomPicturesMessages } from './room-pictures.messages'

export const MESSAGES = registerCatalog('i18n:room-pictures.de', {
  choose: select({
    karaoke: 'Wähle deine Karaoke-Bühne',
    ear: 'Wähle deinen Raum im Ear Lab',
    sing: 'Wähle deinen Sing-Raum',
    piano: 'Wähle deinen Klavierraum',
    guitar: 'Wähle deinen Gitarrenraum',
  }),
  available: 'Verfügbare Hintergründe',

  // ── On a card ──
  selected: 'Gewählt',
  line: select({
    'karaoke-theatre': 'Bühne inklusive',
    'karaoke-tokyo-cyber':
      'Neonlicht im Regen, drei Stockwerke über der Straße',
    'karaoke-broadway-theater': 'Ein goldenes Bühnenportal und ein leerer Saal',
    'ear-regulator-room': 'Uhrenwerkstatt spätabends, eine Lampe am Werktisch',
    'ear-glasshouse-bench':
      'Derselbe Tisch, morgens im viktorianischen Glashaus',
    'sing-retro-analog-studio': 'Regieraum in Nussbaum, das Mischpult leuchtet',
    'sing-rehearsal-attic':
      'Eichenbalken, ein Klavier, nachts eine Messinglampe',
    'sing-choir-room': 'Leere Podeste am Abend, eine Lampe am Notenpult',
    'piano-afterglow': 'Ein Konzertflügel zur blauen Stunde',
    'piano-morning-conservatory': 'Warmes Tageslicht, um ohne Eile zu üben',
    'piano-nocturne-studio':
      'Ein nachtblaues Studio für stille Abende am Klavier',
    'piano-brick-practice-loft':
      'Ein offenes Loft zum Proben, mit warmem Backstein',
    'piano-quiet-music-library':
      'Ein Übungsraum voller Bücher, abends im Lampenlicht',
    'piano-ambient-led-studio':
      'Ein dunkles Studio, durch das langsam Farben ziehen',
    'velvet-rehearsal': 'Bernsteinfarbene Lampen, zugezogene Vorhänge',
    'valve-corner': 'Glühende Röhren, gestapelte Boxen',
    'blue-hour-roof': 'Dämmerung über der Stadt, unter freiem Himmel',
    'daylight-loft': 'Helle Fenster, nackte Dielen',
    'guitar-midnight-canyon': 'Wüstenfels, ein Verstärker und der Nachthimmel',
  }),
  included: 'Inklusive',

  // ── After a press on a card ──
  preparingStage: 'Deine Bühne wird vorbereitet\u00a0…',
  preparingRoom: 'Dein Raum wird vorbereitet\u00a0…',
  notSelected:
    'Der Hintergrund konnte nicht gewählt werden. Versuch es noch mal.',
} satisfies Translation<RoomPicturesMessages>)
