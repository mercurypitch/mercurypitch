// ============================================================
// Home, and what Gravity shares of it, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// `{degree}` opens with its syllable, `Mi (3)`, and stands bare. On a mark
// it is the number alone, behind `Stupanj`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { HomeDrillMessages } from './home-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-home-drill.hr', {
  // ── Home, on its "?" sheet ──
  measures: '{faculty} · stupnjevi',
  description:
    'Kratka kadenca ti kaže gdje je dom, a onda čuješ jedan ton. Imenuj njegov stupanj u ljestvici. Takav sluh ti pomaže i u pravoj glazbi: ne „velika seksta”, nego „taj ton je La i teži prema\u00a0Sol”.',

  // ── Before a run ──
  prompt: 'Kadenca zadaje tonalitet, onda čuješ jedan ton. Imenuj stupanj.',
  singNote:
    'S mikrofonom odgovaraš samo po sluhu, jer nema tipki na kojima se može slučajno pogoditi, a uz svaki ton mjeri se i intonacija. Oktava nije važna: otpjevaj ili odsviraj stupanj tamo gdje ti\u00a0leži.',
  micWaiting: 'Uključivanje mikrofona…',

  // ── The answer is due, said over the stage ──
  question: 'Koji je to stupanj?',
  sing: 'Otpjevaj ili odsviraj taj stupanj…',
  unclear: 'Nisam dobro čuo. Još jednom, glasnije i stabilnije.',
  listening: 'Mikrofon čeka tvoj ton',
  mic: select({
    key: 'Tonalitet',
    note: 'Ton',
    answer: 'Mikrofon uključen',
    verdict: 'Dalje',
  }),

  // ── The verdict ──
  rightInTune: 'Točno. {degree}, potpuno čisto.',
  rightOff: select({
    sharp: 'Točno. {degree}, {cents}\u00a0¢ previsoko.',
    flat: 'Točno. {degree}, {cents}\u00a0¢ prenisko.',
  }),
  // The note sounds again as this is said, and `ovo` points at it. After a
  // miss that was sung, `to je bio` would be the singer's own note.
  wrong: 'Ovo je {degree}. Poslušaj kako se vraća kući.',
  skipped:
    'Nisam čuo jasan ton. Traženi stupanj je {degree}. Pitanje se preskače, a rejting se ne mijenja.',

  // ── The room's header ──
  answersBy: select({ mic: 'na\u00a0mikrofon', tap: 'na\u00a0tipke' }),

  // ── The plate after a run ──
  voiceRating: 'Rejting s mikrofonom',
  voiceRatingSet: 'Rejting s mikrofonom, ovaj izbor',
  markRight: 'Stupanj\u00a0{degree}',
  markSkipped: 'Stupanj\u00a0{degree} (preskočen)',
  markMissed: 'Stupanj\u00a0{degree} (tvoj odgovor: {pick})',
  skippedCount: plural({
    one: '{n}\u00a0pitanje preskočeno (nejasan\u00a0ton)',
    few: '{n}\u00a0pitanja preskočena (nejasan\u00a0ton)',
    other: '{n}\u00a0pitanja preskočeno (nejasan\u00a0ton)',
  }),
  voiceOff:
    'Kad je odgovor točan, tvoj glas obično odstupa {cents}\u00a0¢ od\u00a0tona',
  earWithVoice: 'Sluh i glas idu ukorak.',
  earLeads:
    'Tvoj sluh (na tipke {ear}) je ispred glasa (na mikrofon {voice}). Ton već čuješ; sad ga vježbaj i\u00a0pjevati.',
  voiceLeads:
    'Tvoj glas (na mikrofon {voice}) je ispred sluha (na tipke {ear}). To je rijetko, pa vrijedi još koji krug na\u00a0tipke.',
} satisfies Translation<HomeDrillMessages>)
