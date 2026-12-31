// ============================================================
// Gravity, any of the twelve over a key, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// `{list}` arrives in the nominative, so it stands behind a colon.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GravityDrillMessages } from './gravity-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-gravity-drill.hr', {
  // ── On its "?" sheet ──
  measures: '{faculty} · kromatska ljestvica',
  description:
    'Kadenca zadaje tonalitet, onda čuješ jedan ton, bilo koji od dvanaest, a ne samo iz ljestvice. Imenuj ga: sedam tonova ljestvice brojem, a ostalih pet brojem i predznakom (♭2, ♭3, ♯4, ♭6, ♭7). Odgovori na tipkama idu u rejting vježbe „Gravitacija”, a on računa i s time da se naslijepo pogodi jedan od dvanaest. Za odgovore preko mikrofona rejting je zaseban i nikad ne mijenja težinu\u00a0pitanja.',

  // ── Before a run ──
  prompt: 'Kadenca, onda jedan ton, bilo koji od dvanaest. Koji?',
  promptOf: 'Kadenca, onda jedan ton: {list}. Koji je to?',

  // ── The answer is due ──
  question: 'Koji je to od dvanaest tonova?',
  questionOf: select({
    '2': 'Koji je to od dva tona?',
    '3': 'Koji je to od tri tona?',
    '4': 'Koji je to od četiri tona?',
    '5': 'Koji je to od pet tonova?',
    '6': 'Koji je to od šest tonova?',
    '7': 'Koji je to od sedam tonova?',
    '8': 'Koji je to od osam tonova?',
    '9': 'Koji je to od devet tonova?',
    '10': 'Koji je to od deset tonova?',
    '11': 'Koji je to od jedanaest tonova?',
  }),
  questionOfMany: plural({
    one: 'Koji je to od {n}\u00a0tona?',
    few: 'Koji je to od {n}\u00a0tona?',
    other: 'Koji je to od {n}\u00a0tonova?',
  }),
} satisfies Translation<GravityDrillMessages>)
