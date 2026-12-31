// ============================================================
// A voiceprint: its readings, its picture and its link, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md,
// section 4.9). A change is `raspon 24, sad 26 polutonova`: `s 24 na 26` would
// be `sa` before 60 and 100, and the code hands over the number. `{date}` is a
// genitive already, "of 5 October", so it stands behind `od` and by itself. A
// type of voice is a word alone before `po rasponu`, "tenor, by range".

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { VoiceprintMessages } from './voiceprint.messages'

export const MESSAGES = registerCatalog('i18n:voiceprint.hr', {
  // ── The readings ──
  reading: select({
    range: 'Raspon',
    accuracy: 'Točnost',
    steadiness: 'Stabilnost',
  }),
  notes: '{low} do {high}',

  // ── Painted on the picture ──
  spans: plural({
    one: 'Raspon · {n}\u00a0poluton',
    few: 'Raspon · {n}\u00a0polutona',
    other: 'Raspon · {n}\u00a0polutonova',
  }),
  scoreIs: select({
    accuracy: 'Točnost {score}',
    steadiness: 'Stabilnost {score}',
  }),
  bassBaritone: 'Bas-\u2060bariton',
  like: 'kao {singer}',
  yourTwin: 'tvoj glas blizanac',
  typeRange: '{type} po rasponu',

  // ── What changed since the last time ──
  since: 'Od {date}: {changes}',
  sameAsLast: 'Danas slično kao {date}',
  spanMoved: plural({
    one: 'raspon {before}, sad {n}\u00a0poluton',
    few: 'raspon {before}, sad {n}\u00a0polutona',
    other: 'raspon {before}, sad {n}\u00a0polutonova',
  }),
  scoreMoved: select({
    accuracy: 'točnost {before}, sad {now}',
    steadiness: 'stabilnost {before}, sad {now}',
  }),
  similar: select({
    span: 'raspon sličan',
    accuracy: 'točnost slična',
    steadiness: 'stabilnost slična',
  }),

  // ── Sending it ──
  title: 'Moj otisak glasa',
  mapped: 'Ovako izgleda moj glas: {link}',
  isMyTwin: 'Moj glas blizanac je {singer}: {link}',
  linkCopied:
    'Poveznica je kopirana. Zalijepi je gdje želiš i\u00a0pokazat će tvoju\u00a0karticu.',
  twinLinkCopied:
    'Poveznica je kopirana. Zalijepi je gdje želiš i\u00a0pokazat će tvoj glas\u00a0blizanac.',
  linkNotCopied: 'Poveznica se ovdje nije\u00a0kopirala.',
} satisfies Translation<VoiceprintMessages>)
