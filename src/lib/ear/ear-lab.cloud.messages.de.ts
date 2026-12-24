// ============================================================
// The Ear Lab with songs of one's own, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// The same lines as in station-sheet.messages.de.ts and path.messages.de.ts,
// for a singer who can bring a song.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EarLabCloudMessages } from './ear-lab.cloud.messages'

export const MESSAGES = registerCatalog('i18n:ear-lab-cloud.de', {
  // ── Merc's line on a station's sheet ──
  colorLine:
    'Bei „Akkorde“ hörst du einen, bei „Kadenz“ ein paar nacheinander. Das Mischpult will einen Song von dir.',
  wildLine:
    'Deine eigenen Songs, analysiert nach den Tönen, auf denen deine Stimme landet.',

  // ── The Field Book with no song yet ──
  noSongs:
    'Noch keine Songs. Importiere einen im Karaoke-Raum, dann erscheint hier seine Seite.',

  // ── The Ear Path ──
  firstWildNote: 'Eine Übung mit einem deiner eigenen Songs.',
} satisfies Translation<EarLabCloudMessages>)
