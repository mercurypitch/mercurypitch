// ============================================================
// Merc's lines in Harmony, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// What Merc says aloud is English: each line under it is a subtitle, the
// same thought in the same order.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { HarmonyMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:harmony-merc.it', {
  // ── As the room opens (said aloud) ──
  introThird: 'Io canto la mia frase. Tu\u00a0la\u00a0canti una terza sopra.',
  introLamps:
    'La mia frase sono le luci turchesi. La\u00a0tua, quelle dorate, una terza sopra.',
  introBoth:
    'Canto la mia frase, poi la tua. Dopo la canti tu, una terza sopra.',
  introTogether:
    'Metti le cuffie. Canto la mia frase, poi la cantiamo insieme.',
  introBothTogether:
    'Metti le cuffie. Canto la mia frase, poi la tua. Poi le cantiamo insieme.',

  // ── Before each line (shown only) ──
  callFirst: 'Prima la mia frase. Poi la tua, una terza sopra.',
  callBoth: 'La mia frase, poi la tua. Dopo la canti\u00a0tu.',
  callBelow:
    'Questa volta la tua frase va sotto la mia, una terza più\u00a0giù.',
  callTogether: 'Prima la mia frase. Poi\u00a0canta la tua con\u00a0me.',
  callBothTogether: 'La mia frase, poi la tua. Dopo cantala con\u00a0me.',

  // ── After a line sung in harmony (shown only) ──
  landedHarmony: 'In armonia. Prossima frase.',
  landedThird: 'Ogni nota una terza sopra.',
  landedBelow: 'Ogni nota una terza sotto.',

  // ── After a missed note (shown only): he sings his note, then the
  // harmony's, the third above or below it ──
  missedListen: select({
    above: 'Non proprio. Ascolta: {from}, poi {note}\u00a0sopra.',
    below: 'Non proprio. Ascolta: {from}, poi {note}\u00a0sotto.',
  }),
  // Short of the harmony is too low above his line and too high below it.
  shortOf: select({
    above: 'Troppo in basso. Ascolta: {from}, poi {note}\u00a0sopra.',
    below: 'Troppo in alto. Ascolta: {from}, poi {note}\u00a0sotto.',
  }),
  overPast: select({
    above: 'Troppo in alto. Ascolta: {from}, poi {note}\u00a0sopra.',
    below: 'Troppo in basso. Ascolta: {from}, poi {note}\u00a0sotto.',
  }),
  silentLine: select({
    above:
      'Quella nota non l’ho sentita. Ascolta: {from}, poi {note}\u00a0sopra.',
    below:
      'Quella nota non l’ho sentita. Ascolta: {from}, poi {note}\u00a0sotto.',
  }),

  // ── At the result (said aloud) ──
  allHarmony:
    'Tutte le frasi in armonia. Quando ti viene facile, prova il livello successivo.',
  allHarmonyLast: 'Tutte le frasi in armonia.',
  mostHarmony: 'Una buona sessione. Tocca una frase per ascoltarla a due voci.',
  someHarmony: 'Ascolta la mia nota, poi trova la sua terza prima di cantare.',
  noneLearning:
    'Per l’armonia ci vuole qualche sessione. Al\u00a0livello\u00a0Base canto prima io la tua frase.',
  bestNew: 'Un nuovo record a questo livello.',
  silentRun:
    'Questa volta non ho sentito nessuna voce. Tocca il microfono quando vuoi.',
} satisfies Translation<HarmonyMercMessages>)
