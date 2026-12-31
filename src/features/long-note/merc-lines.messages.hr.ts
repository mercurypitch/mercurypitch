// Merc's lines in Long note in Croatian (hr-HR): his bubble and the chip over the lantern.
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LongNoteMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:long-note-merc.hr', {
  // ── As the room opens, and after a take is stopped (said aloud) ──
  introBreathe: 'Udahni pa drži svoj ton.',
  introEasy: 'Drži ton dok glas ide sam od sebe.',
  introFills: 'Drži ton. Dok si na njemu, fenjer se puni.',
  anyEasy: 'Otpjevaj ton koji ti leži. Ja ću ga naći.',
  anyFollow: 'Počni od tona koji ti leži. Ja te pratim.',

  // ── While the mic listens for the note ──
  listenReady: 'Kad god želiš. Slušam te.',
  listenBreathe: 'Uzmi zraka, onda otpjevaj {note}.',

  // ── In the chip while the note is held ──
  // One line each: the chip must not wrap.
  lockHold: 'To je {note}. Drži ga tu.',
  lockRight: 'Točno na {note}.',
  foundHold: 'Evo ga: {note}. Sad ga drži.',
  foundThere: 'Neka bude {note}. Drži ga tu.',
  steadyKeep: 'Stabilno. Drži ga tako.',
  steadyNice: 'Lijepo i stabilno.',
  sharpTouch: 'Malo previsoko. Ciljaj malo niže.',
  sharpEase: 'Previsoko. Ciljaj malo niže.',
  flatTouch: 'Malo prenisko. Ciljaj malo više.',
  flatLift: 'Prenisko. Ciljaj malo više.',
  breakOff: 'Ton je pobjegao. Nađi opet {note}.',
  fullKeepGoing: '12\u00a0sekundi, pola fenjera. Drži do vrha.',
  fullHalfway: 'Na pola si puta. Drži do vrha.',
  topSteady: 'Stabilno. Vrh se puni.',
  topRising: 'Lijepo i stabilno. Vrh se puni.',
  topFilling: 'Na tonu. Vrh se puni.',
  topStay: 'I dalje na tonu. Vrh se puni.',
  topSteadier: 'Vrh traži stabilniji ton.',
  topStill: 'Na tonu. Za vrh ga drži stabilnije.',
  brimLetGo: 'Pun do vrha. Sad možeš pustiti ton.',
  brimGo: 'Pun do ruba. Pusti ton kad god želiš.',

  // ── After the take ──
  bestNote: 'Novi rekord na {note}!',
  bestLongest: 'To je tvoj najduži {note} dosad.',
  resultAgain: 'Lijep ton. Još jedan?',
  resultTwelve: 'Lijep ton. Uz 12\u00a0sekundi na tonu fenjer je napola pun.',
  resultLonger: 'Preko 12\u00a0sekundi na {note}. Za vrh drži još dulje.',
  resultHoldLonger: 'Drži {note} dulje, pa će se napuniti i vrh.',
  resultSteadier: 'Preko 12\u00a0sekundi na {note}. Stabilniji ton puni i vrh.',
  resultStiller: 'Drži {note} stabilnije, pa će vrh biti puniji.',
  resultBrimOn: 'Pun do ruba, na {note}.',
  resultTop: 'Fenjer je pun do vrha, na {note}.',
  missedHear: 'Dodirni {note} i poslušaj ga, pa kreni opet.',
  missedNever: 'To još nije bio {note}. Poslušaj ga, pa kreni opet.',
  againFresh: 'Isti ton, novi udah.',
  // Taken in turn with the line above, so also before a later try: it counts none.
  againTwo: 'Još jednom. Prvo udahni.',

  // ── At rest ──
  sleepWake: 'Otpjevaj {note} i probudi me.',
  sleepAny: 'Otpjevaj bilo koji ton i probudi me.',
  restQuiet:
    'Cijelu minutu te nisam čuo, pa se mikrofon isključio. Dodirni ga i pjevaj.',
  restAgain:
    'Mikrofon se isključio: minutu te nisam čuo. Dodirni ga i kreni opet.',
  leftStopped:
    'Ton staje kad izađeš iz aplikacije. Dodirni mikrofon i kreni opet.',
} satisfies Translation<LongNoteMercMessages>)
