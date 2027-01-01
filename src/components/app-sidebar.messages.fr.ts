// ============================================================
// The panel at the side of the website's pages, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The six switches have room for eight characters, so the playhead is
// `Curseur` here and `la tête de lecture` in a sentence. `Ta voix` is the
// card with the note one sings: `Justesse` is said on the other, with the
// score. The heading over the key, the octave and the scale names what stands
// under it.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AppSidebarMessages } from './app-sidebar.messages'

export const MESSAGES = registerCatalog(
  'i18n:app-sidebar.fr',
  {
    // ── The panel itself ──
    expand: 'Développer la barre latérale',
    collapse: 'Réduire la barre latérale',
    close: 'Fermer le menu',

    // ── The three buttons that explain the website ──
    learn: 'Apprendre',
    learnTip: 'L’app expliquée en courts chapitres',
    guide: 'Guide',
    guideTip: 'Visites guidées interactives',
    tour: 'Visite guidée',
    tourTip: 'Suivre la visite guidée de cette page',

    // ── The voice that sings the notes ──
    character: 'Personnage',
    voiceChosen: 'Tu as choisi {voice}\u00a0!',

    // ── The key, the octave and the scale ──
    playbackSetup: 'Tonalité et gamme',
    lowerOctave: 'Une octave plus bas',
    higherOctave: 'Une octave plus haut',
    naturalMinor: 'Mineur naturel',
    customScales: 'Gammes personnalisées',
    custom: 'Gamme personnalisée',
    customTip: 'Créer une gamme personnalisée',

    // ── Two headings ──
    mic: 'Micro et sensibilité',
    activity: 'Activité',

    // ── What the page draws ──
    display: 'Affichage',
    ball: 'Balle',
    playhead: 'Curseur',
    grid: 'Grille',
    notes: 'Notes',
    stats: 'Score',
    pitch: 'Ta voix',
  } satisfies Translation<AppSidebarMessages>,
  { sameAsEnglish: ['guide', 'notes'] },
)
