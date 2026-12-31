// ============================================================
// The First note demo's tooltips, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// The demonstration's own voice is `glas`, and the singer of the song is
// `vokal`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { FirstNoteDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:first-note-demo.hr', {
  band: 'Bend svira do ulaska vokala i broji zadnje četiri dobe.',
  turn: 'Onda uđi na prvi ton vokala: vodi te samo bend.',
  low: 'Glas je ušao cijeli ton ispod prvog tona vokala.',
  sings: 'Glas nije uhvatio ton. Slušaj: pjeva ga Merc.',
  lands: 'Na prvom tonu vokala, u pojasu svjetla: ton je uhvaćen.',
} satisfies Translation<FirstNoteDemoMessages>)
