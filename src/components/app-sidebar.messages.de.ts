// ============================================================
// The panel at the side of the website's pages, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// `Ergebnis` is the card with the score, and `Position` the line that shows
// where the melody is. The heading over the key, the octave and the scale
// names what stands under it.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AppSidebarMessages } from './app-sidebar.messages'

export const MESSAGES = registerCatalog(
  'i18n:app-sidebar.de',
  {
    // ── The panel itself ──
    expand: 'Seitenleiste ausklappen',
    collapse: 'Seitenleiste einklappen',
    close: 'Menü schließen',

    // ── The three buttons that explain the website ──
    learn: 'Lernen',
    learnTip: 'Die App, in kurzen Kapiteln erklärt',
    guide: 'Guide',
    guideTip: 'Interaktive Rundgänge',
    tour: 'Rundgang',
    tourTip: 'Rundgang durch diese Seite starten',

    // ── The voice that sings the notes ──
    character: 'Figur',
    voiceChosen: '{voice} ausgewählt!',

    // ── The key, the octave and the scale ──
    playbackSetup: 'Tonart und Tonleiter',
    lowerOctave: 'Eine Oktave tiefer',
    higherOctave: 'Eine Oktave höher',
    naturalMinor: 'Natürliches Moll',
    customScales: 'Eigene Tonleitern',
    custom: 'Eigene Tonleiter',
    customTip: 'Eigene Tonleiter erstellen',

    // ── Two headings ──
    mic: 'Mikrofon',
    activity: 'Aktivität',

    // ── What the page draws ──
    display: 'Anzeige',
    ball: 'Ball',
    playhead: 'Position',
    grid: 'Raster',
    notes: 'Noten',
    stats: 'Ergebnis',
    pitch: 'Tonhöhe',
  } satisfies Translation<AppSidebarMessages>,
  { sameAsEnglish: ['guide', 'ball'] },
)
