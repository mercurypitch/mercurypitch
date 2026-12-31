// ============================================================
// Sing the Universe, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md,
// section 4.9). Clusters, telescopes and catalogs are named as Germany's
// astronomers name them: `Perseushaufen`, `Röntgenteleskop Chandra`. The note
// keeps the app's name, `B♭` (section 5).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { CosmicMessages } from './cosmic-melodies.messages'

export const MESSAGES = registerCatalog('i18n:cosmic.de', {
  // ── The three to pick from ──
  title: 'Sing das Universum',
  lede: 'Kurze Melodien aus echten Messdaten des Kosmos, angepasst an deinen Stimmumfang. Hör zu und sing sie\u00a0nach.',
  melody: select({
    orion: 'Orion geht auf',
    'pulsar-clock': 'Die Pulsaruhr',
    perseus: 'Der Perseus-Ton',
  }),
  blurb: select({
    orion:
      'Gürtel und Schultern des Orion, gesungen nach ihrer Deklination: ein Halbton für jeden Grad am\u00a0Himmel.',
    'pulsar-clock':
      'Fünf berühmte Pulsare: die Frequenz, mit der jeder rotiert, um ganze Oktaven in deinen Stimmumfang\u00a0verschoben.',
    perseus:
      'Der tiefste Ton, der je im Universum beobachtet wurde: Das Schwarze Loch im Perseushaufen summt ein B♭. Halte diesen Ton, 57\u00a0Oktaven\u00a0höher.',
  }),
  source: select({
    orion: 'Sternpositionen: ESA Gaia\u00a0/\u00a0Hipparcos',
    'pulsar-clock': 'Rotationsfrequenzen: Pulsarkatalog des\u00a0ATNF',
    perseus: 'Röntgenteleskop Chandra der NASA\u00a0(2003)',
  }),
  back: select({
    results: 'Zurück zu den Ergebnissen',
    mirror: 'Zurück zu Voice Mirror',
  }),
  noMic:
    'Das Mikrofon konnte nicht geöffnet werden. Prüfe im Browser die Erlaubnis für das Mikrofon und versuch es noch\u00a0mal.',

  // ── Singing one ──
  noteOf: 'Ton {n} von {all}: {note} (egal in welcher\u00a0Oktave)',

  // ── The score ──
  share: 'Teilen',
  copyHint: 'Das Bild der Karte in die Zwischenablage kopieren',
  another: 'Noch eine singen',
  done: 'Fertig',
} satisfies Translation<CosmicMessages>)
