// ============================================================
// Merc's lines in Ng slides, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// What Merc says aloud is English: each line under it is a subtitle, the
// same thought in the same order. "ng" is shown by `lungo`, whose n is
// this very sound, and the hum as a thing that stops is `la “ng”`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { NgSlidesMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:ng-slides-merc.it', {
  // ── As the room opens, and after a run is stopped (said aloud) ──
  introSing:
    'Canticchia su “ng”, come la n di “lungo”. Fai\u00a0scivolare la voce su e giù.',
  introFollow: 'Canticchia su “ng” e segui l’arco su e giù.',
  routineSlide: 'Canticchia su “ng”, scivolando lungo l’arco.',
  anyBuild:
    'Prima canticchia una nota comoda. Le\u00a0sirene partiranno da lì.',
  foundStart: 'Eccola. La prima sirena parte da\u00a0{note}.',

  // ── Before the first slide: the first note plays, then the arch rolls in ──
  listenReach: 'Ecco {note}. Canticchiala quando l’arco mi raggiunge.',
  listenStart: 'Questa è {note}. Comincia quando l’arco mi raggiunge.',

  // ── Between slides: about the slide just sung ──
  onKeep: 'Sulla linea. Continua a far scivolare la voce.',
  behind: 'Un po’ dietro la linea. Comincia prima la sirena.',
  ahead: 'Davanti alla linea. Rallenta la sirena.',
  topFlat: 'Sotto {top}. Punta un po’ più in alto.',
  topSharp: 'Oltre {top}. Torna giù prima.',
  jump: 'Un salto intorno a\u00a0{note}. Passaci lentamente, scivolando.',
  break: 'La “ng” si è fermata. Tienila fino alla fine della sirena.',
  breath: 'Respira. La prossima sirena parte da\u00a0{note}.',
  silent:
    'Qui non ho sentito la “ng”. La prossima sirena parte da\u00a0{note}.',
  cleanSmooth: 'Una sirena fluida.',
  cleanJumps: 'Qui nessun salto.',

  // ── At the result: about the whole run ──
  resultClean: 'Cinque sirene, nessun salto.',
  resultFlip:
    'La voce salta ogni volta intorno a\u00a0{note}. Rallenta in quel punto.',
  resultTops: 'Le cime erano calanti. Arriva in pieno sulla nota più acuta.',
  resultLate: 'La voce era dietro la linea. Comincia ogni sirena un po’ prima.',
  result: 'Sulla linea: {pct}\u00a0del\u00a0tempo.',
  newBest: 'Nuovo record. Sulla linea: {pct}\u00a0del\u00a0tempo.',
  again: 'Stesse sirene, nuovo respiro.',

  // ── The mic closed by itself ──
  restOff:
    'Un minuto senza “ng”: il\u00a0microfono si è spento. Toccalo per ricominciare.',
  leftStopped:
    'Hai lasciato l’app e la sessione si è fermata. Tocca il microfono per ricominciare.',
} satisfies Translation<NgSlidesMercMessages>)
