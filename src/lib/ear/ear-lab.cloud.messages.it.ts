// ============================================================
// The Ear Lab with songs of one's own, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The two station lines are the ones of station-sheet.messages.it.ts, on the
// singer's own songs.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EarLabCloudMessages } from './ear-lab.cloud.messages'

export const MESSAGES = registerCatalog('i18n:ear-lab-cloud.it', {
  // ── Merc's line on a station's sheet ──
  colorLine:
    'In “Accordi” ne senti uno alla volta, in “Cadenza” alcuni di\u00a0seguito. Il mixer vuole una delle tue\u00a0canzoni.',
  wildLine:
    'Le tue canzoni, analizzate per trovare le note su cui si posa la tua\u00a0voce.',

  // ── The Field Book with no song yet ──
  noSongs:
    'Ancora nessuna canzone. Importane una nella stanza Karaoke e la sua pagina apparirà\u00a0qui.',

  // ── The Ear Path ──
  firstWildNote: 'Una prova su una delle tue\u00a0canzoni.',
} satisfies Translation<EarLabCloudMessages>)
