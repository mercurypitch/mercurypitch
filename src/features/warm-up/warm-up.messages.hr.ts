// ============================================================
// The Warm-up, in Croatian (hr-HR): its path, its stops and its level
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// The words on the path, on Next and at the end are the glossary's short
// forms (its section 4.6).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { WarmUpMessages } from './warm-up.messages'

export const MESSAGES = registerCatalog('i18n:warm-up.hr', {
  // ── The chip under the bar ──
  minutes: plural({
    one: '{n}\u00a0min',
    few: '{n}\u00a0min',
    other: '{n}\u00a0min',
  }),
  today: plural({
    one: 'Stanice danas:\u00a0{done}\u00a0od\u00a0{n}',
    few: 'Stanice danas:\u00a0{done}\u00a0od\u00a0{n}',
    other: 'Stanice danas:\u00a0{done}\u00a0od\u00a0{n}',
  }),
  warmedUpToday: 'Danas upjevano',

  // ── The path ──
  stops: 'Stanice upjevavanja',
  song: 'Pjesma',
  lipRoll: 'Usne',
  firstNote: 'Prvi ton',
  // A neuter names no thing, so it is right under every stop.
  skipped: 'Preskočeno',
  stopSaid: select({
    waiting: '{name}, na čekanju',
    next: '{name}, sljedeća stanica',
    done: '{name}, stanica gotova',
    skipped: '{name}, stanica preskočena',
  }),
  stopSaidLine: '{name}, stanica gotova, {line}',

  // ── The buttons ──
  start: 'Kreni s upjevavanjem',
  next: 'Dalje: {name}',
  skip: 'Preskoči',
  skipStop: 'Preskoči stanicu „{name}”',
  stay: 'Ostani ovdje',
  countdown: plural({
    one: 'Sljedeća stanica: {name}, za {n}\u00a0sekundu. Odaberi „{stay}” ako želiš pričekati.',
    few: 'Sljedeća stanica: {name}, za {n}\u00a0sekunde. Odaberi „{stay}” ako želiš pričekati.',
    other:
      'Sljedeća stanica: {name}, za {n}\u00a0sekundi. Odaberi „{stay}” ako želiš pričekati.',
  }),
  // A result brings a colon of its own (`Svjetlo: 86 %`), so the name
  // stands before a middle dot.
  card: '{name}\u00a0· {line}',
  cardSkipped: '{name}\u00a0· Preskočeno',
  again: 'Ponovi',

  // ── The end ──
  warmedUp: 'Upjevavanje gotovo',
  endSaid: plural({
    one: 'Upjevavanje gotovo. Stanice danas: {done} od {n}',
    few: 'Upjevavanje gotovo. Stanice danas: {done} od {n}',
    other: 'Upjevavanje gotovo. Stanice danas: {done} od {n}',
  }),
  done: 'Gotovo',
  // It opens the list of songs.
  sing: 'Na pjesmu',
  warmUpAgain: 'Još jednom',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Spori valovi i sirene s puno prostora, više prostora oko dugog tona, tri spora tona po frazi u vježbi „Jeka” i linija prvog tona od\u00a0početka.',
  levelSinger:
    'Srednje brzi valovi i sirene, lagani vibrato na dugom tonu, četiri tona po frazi u vježbi „Jeka” i prvi ton po\u00a0sluhu.',
  levelProfessional:
    'Brzi valovi i sirene bez tonova pri udahu, dugi ton gotovo bez vibrata, pet brzih tonova po frazi u vježbi „Jeka” i prvi ton bez linije dok ga ne\u00a0uhvatiš.',
  levelLearningNoFirstNote:
    'Spori valovi i sirene s puno prostora, više prostora oko dugog tona i tri spora tona po frazi u vježbi\u00a0„Jeka”.',
  levelSingerNoFirstNote:
    'Srednje brzi valovi i sirene, lagani vibrato na dugom tonu i četiri tona po frazi u vježbi\u00a0„Jeka”.',
  levelProfessionalNoFirstNote:
    'Brzi valovi i sirene bez tonova pri udahu, dugi ton gotovo bez vibrata i pet brzih tonova po frazi u vježbi\u00a0„Jeka”.',
} satisfies Translation<WarmUpMessages>)
