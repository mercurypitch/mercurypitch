// ============================================================
// Break glass with your voice, the room, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md,
// section 4.8). A rep is an `essai`: one go of eight seconds, and the glass
// breaks or it does not. The recording of it is an `enregistrement`, since it
// has its sound, and the whole visit a `séance`.
//
// The lock, the time a voice stays on the note, is said as what it is:
// `sur la note`, and in the first readout, in six letters, `juste`. The
// pronoun of a note is `la`. `Prêt` would give the singer a gender, so the
// button says `Commencer`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassRoomMessages } from './glass-room.messages'

export const MESSAGES = registerCatalog('i18n:glass-room.fr', {
  // ── In a corner of every screen but the first ──
  privacyName: 'Confidentialité\u00a0: ce que deviennent tes données audio',
  privacy:
    'La confidentialité est prévue dès la conception\u00a0: tes données audio restent toujours sur cet appareil. L’analyse se fait dans ton navigateur. Les enregistrements que tu ne gardes pas disparaissent quand tu quittes la page\u00a0; un enregistrement n’entre dans l’historique local d’«\u00a0Écoute-toi\u00a0» que si tu choisis «\u00a0Garder\u00a0». Tes résultats restent sur l’appareil.',

  // ── At the foot of the page ──
  poweredBy: 'Propulsé par TypeGPU',
  opening: select({
    mirror: 'Ouverture de Voice Mirror…',
    karaoke: 'Ouverture de Karaoke Night…',
  }),

  // ── Finding the singer's note ──
  ceilingTitle: 'Trouve ta note la\u00a0plus\u00a0haute',
  ceilingHow:
    'Fais glisser ta voix du grave à l’aigu, comme la sirène. Le verre s’accorde à ta\u00a0voix.',
  glideAgain:
    'Le micro n’a pas capté assez de son. Encore une fois, un peu plus longtemps et plus fort.',
  lowToHigh: 'grave → aigu',
  ready: 'Commencer',
  level: 'Niveau sonore du micro',
  unheardTitle: 'Le micro n’a pas capté assez\u00a0de\u00a0son',
  unheardWays:
    'Le plus souvent, un endroit plus silencieux ou une voix un peu plus forte\u00a0suffit.',
  startOver: 'Recommencer',

  // ── The glass has its note ──
  ringsAt: 'ce verre résonne sur',
  mapped: 'D’après ce que le micro a capté, {ringsAt}',
  pour: 'Atteins la note, tiens-\u2060la et mets-\u2060y toute ta voix. Chaque «\u00a0presque\u00a0» fragilise le\u00a0verre.',

  // ── A rep ──
  rep: 'Essai {n}',
  reach: 'Atteins {note} et tiens-la bien stable.',
  rest: 'Ménage ta voix. Stable plutôt que fort.',
  endSession: 'Terminer la séance',

  coach: select({
    start: 'Chante face au verre',
    breathe: 'Respire. Le verre t’écoute.',
    steady: 'Voilà. Tiens-la bien stable.',
    locked: 'Sur la note. Mets-y toute ta voix.',
    up: 'Monte jusqu’à la ligne dorée.',
    down: 'Descends jusqu’à la ligne dorée.',
    flat: '{cents} trop bas. Monte un peu.',
    sharp: '{cents} trop haut. Descends un peu.',
  }),

  offset: 'Écart',
  resonance: 'Résonance',
  integrity: 'Solidité',
  repName: 'Essai',
  onNote: 'juste',
  farOff: select({ low: 'bas', high: 'haut' }),

  // ── After a rep ──
  // The line stands right under the title: `y` is the voice.
  heardTitle: 'C’était ta voix',
  heardHow: 'T’y habituer, c’est ÇA l’exercice. Règle le son.',
  gapTitle: 'Tu sais maintenant où\u00a0habite\u00a0la\u00a0note',
  gapHow: 'Réécoute-toi, règle le son, à ton rythme.',
  singAgain: 'Chanter à nouveau',
} satisfies Translation<GlassRoomMessages>)
