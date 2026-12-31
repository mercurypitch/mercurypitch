// ============================================================
// Merc's lines in Harmony, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A line to sing is `una frase`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { HarmonyMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:harmony-merc.es', {
  // ── As the room opens (said aloud) ──
  introThird: 'Yo canto mi frase. Tú la cantas una tercera por encima.',
  introLamps:
    'Mi frase son las luces turquesa. La tuya, las doradas, una tercera por encima.',
  introBoth:
    'Canto mi frase y luego la tuya. Después cantas la tuya, una tercera por encima.',
  introTogether:
    'Ponte los auriculares. Canto mi frase y luego cantamos juntos.',
  introBothTogether:
    'Ponte los auriculares. Canto mi frase y luego la tuya. Después las cantamos juntos.',

  // ── Before each line (shown only) ──
  callFirst: 'Primero mi frase. Luego la tuya, una tercera por encima.',
  callBoth: 'Mi frase y luego la tuya. Después la cantas tú.',
  callBelow: 'Esta va por debajo de mí. La tuya, una tercera más grave.',
  callTogether: 'Primero mi frase. Luego canta la tuya conmigo.',
  callBothTogether: 'Mi frase y luego la tuya. Después canta la tuya conmigo.',

  // ── After a line sung in harmony (shown only) ──
  landedHarmony: 'En armonía. Siguiente frase.',
  landedThird: 'Todas las notas, una tercera por encima.',
  landedBelow: 'Todas las notas, una tercera por debajo.',

  // ── After a missed note (shown only): he sings his note, then the
  // harmony's, the third above or below it ──
  missedListen: select({
    above: 'Casi. Escucha: {from} y luego {note} por encima.',
    below: 'Casi. Escucha: {from} y luego {note} por debajo.',
  }),
  shortOf: select({
    above:
      'No ha llegado a la nota. Escucha: {from} y luego {note} por encima.',
    below:
      'No ha llegado a la nota. Escucha: {from} y luego {note} por debajo.',
  }),
  overPast: select({
    above:
      'Se ha pasado de la nota. Escucha: {from} y luego {note} por encima.',
    below:
      'Se ha pasado de la nota. Escucha: {from} y luego {note} por debajo.',
  }),
  silentLine: select({
    above: 'Esa nota no la he oído. Escucha: {from} y luego {note} por encima.',
    below: 'Esa nota no la he oído. Escucha: {from} y luego {note} por debajo.',
  }),

  // ── At the result (said aloud) ──
  allHarmony:
    'Todas las frases en armonía. Cuando te resulte fácil, prueba el siguiente nivel.',
  allHarmonyLast: 'Todas las frases en armonía.',
  mostHarmony: 'Una buena ronda. Toca una frase para escucharla a dos voces.',
  someHarmony: 'Escucha mi nota y busca su tercera antes de cantar.',
  noneLearning:
    'La armonía lleva unas cuantas rondas. En el nivel Aprendiz, primero canto yo tu frase.',
  bestNew: 'Nueva mejor marca en este nivel.',
  silentRun:
    'En esa ronda no he oído ninguna voz. Toca el micrófono cuando quieras.',
} satisfies Translation<HarmonyMercMessages>)
