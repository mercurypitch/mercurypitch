// ============================================================
// Cadence, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { CadenceDrillMessages } from './cadence-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-cadence-drill.hr', {
  // ── On its "?" sheet ──
  measures: '{faculty} · progresije',
  description:
    'Na gitari čuješ progresiju od tri ili četiri akorda, jednu od osam, svaki put u drugom tonalitetu. Imenuj je rimskim brojevima, na jednoj od četiri tipke; ostale tri biraju se iznova za svako pitanje, pa ti nikad ne odaju odgovor. Nakon promašaja čuješ je opet, sporije. Važno je čuti progresiju, a ne akorde: I-\u2060V-\u2060vi-\u2060IV je prvo oblik, a tek onda četiri\u00a0imena.',

  // ── Before a run ──
  prompt: 'Progresija na gitari. Koja je to?',

  // ── The answer is due ──
  question: 'Koja je to progresija?',
} satisfies Translation<CadenceDrillMessages>)
