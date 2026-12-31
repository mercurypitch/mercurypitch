// ============================================================
// Span, how long a phrase the ear holds, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { SpanDrillMessages } from './span-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-span-drill.hr', {
  // ── On its "?" sheet ──
  measures: '{faculty} · pamćenje fraze',
  description:
    'Kadenca zadaje tonalitet, onda čuješ frazu. Koliko će tonova imati, određuju stepenice. Ponovi je redom na ljestvici. Zadnji ton možeš poništiti dok fraza nije potpuna. Nakon dvije zapamćene fraze zaredom sljedeća se produljuje za jedan ton, a nakon promašaja se skraćuje. Očitanje je broj zapamćenih tonova: najdulja fraza koju tvoj sluh drži\u00a0cijelu.',

  // ── Before the first question ──
  prompt: plural({
    one: 'Za početak fraza od {n}\u00a0tona. Dok je ponavljaš cijelu, produljuje se.',
    few: 'Za početak fraza od {n}\u00a0tona. Dok je ponavljaš cijelu, produljuje se.',
    other:
      'Za početak fraza od {n}\u00a0tonova. Dok je ponavljaš cijelu, produljuje se.',
  }),
  singNote:
    'Kad fraza utihne, otpjevaj je ili odsviraj svojim tempom. Svaki ton koji mikrofon čuje upisuje se u tvoj odgovor, a on je gotov kad na trenutak zastaneš ili dodirneš „Gotovo”. Krug s mikrofonom je samo za vježbu i ima zasebno očitanje. Kalibracija je uvijek na\u00a0tipkama.',

  // ── The staircase's level ──
  caption: 'Duljina',

  // ── The verdict, said over the stage ──
  held: plural({
    one: 'Fraza zapamćena. {n}\u00a0ton: {phrase}.',
    few: 'Fraza zapamćena. Sva {n}\u00a0tona: {phrase}.',
    other: 'Fraza zapamćena. Svih {n}\u00a0tonova: {phrase}.',
  }),
  slippedTapped: plural({
    one: 'Zapelo je na {note}. od {n}\u00a0tona. Fraza je bila {phrase}, a tvoj odgovor {answer}.',
    few: 'Zapelo je na {note}. od {n}\u00a0tona. Fraza je bila {phrase}, a tvoj odgovor {answer}.',
    other:
      'Zapelo je na {note}. od {n}\u00a0tonova. Fraza je bila {phrase}, a tvoj odgovor {answer}.',
  }),
  slippedSang: plural({
    one: 'Zapelo je na {note}. od {n}\u00a0tona. Fraza je bila {phrase}, a tvoj odgovor {answer}.',
    few: 'Zapelo je na {note}. od {n}\u00a0tona. Fraza je bila {phrase}, a tvoj odgovor {answer}.',
    other:
      'Zapelo je na {note}. od {n}\u00a0tonova. Fraza je bila {phrase}, a tvoj odgovor {answer}.',
  }),
  slippedSilent: plural({
    one: 'Zapelo je na {note}. od {n}\u00a0tona. Fraza je bila {phrase}.',
    few: 'Zapelo je na {note}. od {n}\u00a0tona. Fraza je bila {phrase}.',
    other: 'Zapelo je na {note}. od {n}\u00a0tonova. Fraza je bila {phrase}.',
  }),
} satisfies Translation<SpanDrillMessages>)
