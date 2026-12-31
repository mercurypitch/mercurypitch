// Merc's lines in Harmony in Croatian (hr-HR).
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// Short of a third below is too high, and past it too low.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { HarmonyMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:harmony-merc.hr', {
  // ── As the room opens (said aloud) ──
  introThird: 'Pjevam svoju frazu. Ti je otpjevaj tercu više.',
  introLamps: 'Moja fraza su tirkizna svjetla. Tvoja su zlatna, tercu iznad.',
  introBoth:
    'Pjevam svoju frazu, onda tvoju. Zatim ti pjevaš svoju, tercu iznad.',
  introTogether: 'Stavi slušalice. Pjevam svoju frazu, onda pjevamo zajedno.',
  introBothTogether:
    'Stavi slušalice. Pjevam svoju frazu, onda tvoju. Zatim ih pjevamo zajedno.',

  // ── Before each line (shown only) ──
  callFirst: 'Prvo moja fraza. Onda tvoja, tercu više.',
  callBoth: 'Moja fraza, onda tvoja. Zatim je otpjevaj ti.',
  callBelow: 'Ova ide ispod mene. Tvoja fraza je tercu niže.',
  callTogether: 'Prvo moja fraza. Onda pjevaj svoju sa mnom.',
  callBothTogether: 'Moja fraza, onda tvoja. Zatim pjevaj svoju sa mnom.',

  // ── After a line sung in harmony (shown only) ──
  landedHarmony: 'Skladno. Sljedeća fraza.',
  landedThird: 'Svaki ton tercu iznad.',
  landedBelow: 'Svaki ton tercu ispod.',

  // ── After a missed note (shown only) ──
  missedListen: select({
    above: 'Ne baš. Slušaj: {from}, onda {note} iznad njega.',
    below: 'Ne baš. Slušaj: {from}, onda {note} ispod njega.',
  }),
  shortOf: select({
    above: 'Prenisko. Slušaj: {from}, onda {note} iznad njega.',
    below: 'Previsoko. Slušaj: {from}, onda {note} ispod njega.',
  }),
  overPast: select({
    above: 'Previsoko. Slušaj: {from}, onda {note} iznad njega.',
    below: 'Prenisko. Slušaj: {from}, onda {note} ispod njega.',
  }),
  silentLine: select({
    above: 'Taj ton nisam čuo. Slušaj: {from}, onda {note} iznad njega.',
    below: 'Taj ton nisam čuo. Slušaj: {from}, onda {note} ispod njega.',
  }),

  // ── At the result (said aloud) ──
  allHarmony:
    'Svaka fraza je skladna. Kad ti ide lako, probaj sljedeću razinu.',
  allHarmonyLast: 'Svaka fraza je skladna.',
  mostHarmony: 'Dobar krug. Dodirni frazu da je čuješ dvoglasno.',
  someHarmony: 'Poslušaj moj ton, nađi tercu od njega, pa tek onda pjevaj.',
  noneLearning:
    'Za dvoglasje treba nekoliko krugova. Na razini Osnovno prvo ja pjevam tvoju frazu.',
  bestNew: 'Novi rekord na ovoj razini.',
  silentRun: 'U ovom krugu nisam čuo glas. Dodirni mikrofon kad god želiš.',
} satisfies Translation<HarmonyMercMessages>)
