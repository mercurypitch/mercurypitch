// ============================================================
// Break glass with your voice, the effects, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md, section
// 4.8). The room the voice sounds in is `akustika`: a `soba` is a room of the app.
// What loudspeakers do to an open microphone has a word that everybody knows from
// a stage, `mikrofonija`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassEffectsMessages } from './glass-effects.messages'

export const MESSAGES = registerCatalog('i18n:glass-effects.hr', {
  panel: 'Efekti za glas',
  title: 'Tvoja akustika',
  presets: 'Gotovi efekti',

  // ── To hear the voice while singing ──
  live: select({
    on: 'Slušaj se uživo: uključeno',
    off: 'Slušaj se uživo: isključeno',
  }),
  speakers: 'Preko zvučnika bi nastala mikrofonija. Samo uz\u00a0slušalice.',
  headphones: 'Nosim slušalice',
  cancel: 'Odustani',
  fedBack:
    'Počela je mikrofonija, pa se slušanje uživo isključilo samo od sebe. Slušalice to\u00a0rješavaju.',
} satisfies Translation<GlassEffectsMessages>)
