// ============================================================
// Echo, a phrase given back, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EchoDrillMessages } from './echo-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-echo-drill.hr', {
  // ── On its "?" sheet ──
  measures: '{faculty} · diktat',
  description:
    'Kadenca zadaje tonalitet, onda čuješ kratku frazu od tri do šest tonova. Ponovi je na ljestvici, ton po ton i redom: 1 je dom, a 1′ dom oktavu više. Zadnji ton možeš poništiti dok fraza nije potpuna; provjerava se cijela. Nakon promašaja čuješ je opet, sporije. Kako rejting raste, uz susjedne tonove stižu i\u00a0skokovi.',

  // ── Before a run ──
  prompt: 'Fraza u zadanom tonalitetu. Ponovi je redom.',
  singNote:
    'Kad fraza utihne, otpjevaj je ili odsviraj svojim tempom. Svaki ton koji mikrofon čuje upisuje se u tvoj odgovor, a on je gotov kad na trenutak zastaneš ili dodirneš „Gotovo”. Za odgovore preko mikrofona rejting je zaseban; težina fraza ista je kao na\u00a0tipkama.',
} satisfies Translation<EchoDrillMessages>)
