// ============================================================
// The way in to Merc's exercises, in Croatian (hr-HR): the picker, the row,
// the Ear Lab's rows and each exercise's line
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// The button of the pill speaks for the singer, so it says `moju`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { ExercisesMessages } from './exercises.messages'

export const MESSAGES = registerCatalog(
  'i18n:exercises.hr',
  {
    // ── The picker ──
    exercises: 'Vježbe',
    close: 'Zatvori',
    pitch: 'Intonacija',
    warmUps: 'Upjevavanje',
    ear: 'Sluh',
    legend: 'Legend',
    mercFirst: 'Merc pjeva prvi',

    // ── Each exercise, one line about it under its name ──
    longNoteLine: 'Drži jedan ton i ispuni fenjer\u00a0svjetlom.',
    echoLine: 'Merc otpjeva frazu. Ponovi je i upali\u00a0zvijezde.',
    warmUpLine: 'Pet stanica, oko četiri minute, a onda\u00a0pjesma.',
    lipRollLine:
      'Pusti usne da vibriraju preko tri vala i osvijetli\u00a0zaljev.',
    ngSlidesLine:
      'Na „ng” otpjevaj pet sirena, za kvintu gore i natrag, i osvijetli\u00a0most.',
    homeNoteLine: 'Bend svira uvod. Otpjevaj ton koji zvuči kao\u00a0dom.',
    firstNoteLine:
      'Pjesma svira do ulaska vokala. Uđi na njegov prvi\u00a0ton.',
    leapLine:
      'Merc otpjeva ton i imenuje skok. Otpjevaj njegov ton, onda\u00a0skoči.',
    harmonyLine:
      'Merc otpjeva kratku frazu. Otpjevaj je tercu iznad\u00a0njega.',

    // ── A best, under a card's line and on the Sing screen's pill ──
    bestOf: plural({
      one: 'Rekord: {best}\u00a0od\u00a0{n}',
      few: 'Rekord: {best}\u00a0od\u00a0{n}',
      other: 'Rekord: {best}\u00a0od\u00a0{n}',
    }),
    bestLit: 'Rekord: {lit}\u00a0%',
    bestOnNote: '{best} na\u00a0{note}',
    warmedUpToday: 'Danas upjevano',

    // ── The Sing screen's pill, to a screen reader ──
    openLast: 'Otvori moju zadnju vježbu',
    allExercises: 'Sve vježbe',

    // ── The Ear Lab ──
    earRooms: 'Sobe za sluh',
    withMerc: 'Sobe koje vodi Merc',
  } satisfies Translation<ExercisesMessages>,
  { sameAsEnglish: ['legend'] },
)
