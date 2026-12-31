// ============================================================
// The Ear Lab with a singer's own songs, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EarLabCloudMessages } from './ear-lab.cloud.messages'

export const MESSAGES = registerCatalog('i18n:ear-lab-cloud.hr', {
  // ── Merc's line on a station's sheet ──
  colorLine:
    'Vježba „Akordi” pušta jedan po jedan akord, „Kadenca” nekoliko zaredom. Mikseta traži jednu od tvojih\u00a0pjesama.',
  wildLine:
    'Iz tvojih pjesama izdvojeni su tonovi na kojima se glas\u00a0zadržava.',

  // ── The Field Book with no song yet ──
  noSongs:
    'Još nema pjesama. Uvezi jednu u sobi Karaoke i ovdje će se pojaviti njezina\u00a0stranica.',

  // ── The Ear Path ──
  firstWildNote: 'Vježba s jednom od tvojih\u00a0pjesama.',
} satisfies Translation<EarLabCloudMessages>)
