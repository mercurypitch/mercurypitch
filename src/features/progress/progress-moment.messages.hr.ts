// ============================================================
// The moment on a share card, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
//
// The name of a run may hold a colon of its own ("Izazov: Skok za oktavu"),
// so it stands in quotation marks. A mark's name and a singer's have none,
// and follow one.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ProgressMomentMessages } from './progress-moment.messages'

export const MESSAGES = registerCatalog('i18n:progress-moment.hr', {
  unlocked: 'Osvojeno: {name}',

  best: 'Novi rekord za\u00a0„{name}”',
  bestBy: plural({
    one: '{n}\u00a0bod više od tvog prethodnog\u00a0rekorda.',
    few: '{n}\u00a0boda više od tvog prethodnog\u00a0rekorda.',
    other: '{n}\u00a0bodova više od tvog prethodnog\u00a0rekorda.',
  }),

  voiceMoved: 'Tvoj otisak glasa se\u00a0promijenio',
  rangeBy: plural({
    one: '{n}\u00a0poluton u\u00a0rasponu',
    few: '{n}\u00a0polutona u\u00a0rasponu',
    other: '{n}\u00a0polutonova u\u00a0rasponu',
  }),
  accuracyBy: plural({
    one: '{n}\u00a0bod u\u00a0točnosti',
    few: '{n}\u00a0boda u\u00a0točnosti',
    other: '{n}\u00a0bodova u\u00a0točnosti',
  }),
  steadinessBy: plural({
    one: '{n}\u00a0bod u\u00a0stabilnosti',
    few: '{n}\u00a0boda u\u00a0stabilnosti',
    other: '{n}\u00a0bodova u\u00a0stabilnosti',
  }),

  streak: plural({
    one: '{n}\u00a0dan vježbanja\u00a0zaredom',
    few: '{n}\u00a0dana vježbanja\u00a0zaredom',
    other: '{n}\u00a0dana vježbanja\u00a0zaredom',
  }),
  streakLine: 'Tvoj niz i\u00a0dalje\u00a0traje.',

  scored: '„{name}”, {percent}',
  challengeLine: select({
    weekly: 'Tvoj zadnji pokušaj za\u00a0Legend.',
    challenge: 'Tvoj zadnji\u00a0izazov.',
  }),

  cameBack: 'Opet si\u00a0tu',
  // Behind `od` every number has the same noun.
  cameBackLine: plural({
    one: 'Ovaj krug dolazi nakon pauze od\u00a0{n}\u00a0dana.',
    few: 'Ovaj krug dolazi nakon pauze od\u00a0{n}\u00a0dana.',
    other: 'Ovaj krug dolazi nakon pauze od\u00a0{n}\u00a0dana.',
  }),

  latest: 'Zadnji zabilježeni\u00a0krug',
  latestScored: 'Zadnji krug: {percent}',

  voiceSaved: 'Tvoj otisak glasa je\u00a0spremljen',
  voiceTwin: 'Tvoj glas blizanac: {singer}',
  voiceRange: 'Raspon od {low} do {high}',

  // ── A place in the league ──
  league: 'Liga',
  leagueTitle: 'Ovaj tjedan pjevaš u\u00a0ligi {league}.',
  leagueUnnamed: 'Tvoj tjedan u\u00a0ligi je\u00a0zabilježen.',
  leagueReason:
    'Tvoj najjasniji nedavni rezultat je sadašnje mjesto u\u00a0ligi.',
  leagueRank: 'Sadašnje mjesto',
  leaguePoints: 'Bodovi u\u00a0ligi',
} satisfies Translation<ProgressMomentMessages>)
