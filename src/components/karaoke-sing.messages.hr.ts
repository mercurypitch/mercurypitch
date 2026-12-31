// ============================================================
// The karaoke studio's Sing view, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). The
// stems looked through are, to the singer, songs: `Pjesme`. The marks from
// `certain` to `weak` speak of the `sličnost`, the word of `threshold`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeSingMessages } from './karaoke-sing.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-sing.hr', {
  // ── Listening ──
  start: 'Počni pjevati',
  tapToStart: 'Dodirni pa pjevaj ili\u00a0pjevuši',
  singing: 'Mikrofon uključen',
  matching: 'Traženje pjesme po tvojoj\u00a0melodiji…',
  stopAndMatch: 'Zaustavi i pronađi',

  // ── What it may do, and where it looks ──
  openBest: 'Odmah otvori najsličniju pjesmu ili melodiju',
  threshold: 'Najmanja sličnost:\u00a0{percent}',
  melodies: 'Melodije',
  stems: 'Pjesme',

  // ── The songs that fit so far, while the singer sings ──
  liveMatches: plural({
    one: 'Najsličnije dosad ({n}\u00a0ton)',
    few: 'Najsličnije dosad ({n}\u00a0tona)',
    other: 'Najsličnije dosad ({n}\u00a0tonova)',
  }),
  openSong: 'Otvori „{song}”',

  // ── Why it stopped: a card over the view ──
  trouble: select({
    microphone:
      'Mercury Sing treba mikrofon. Dopusti ga u postavkama pa pokušaj\u00a0ponovo.',
    melody: 'Ne čuje se melodija. Probaj otpjevati nekoliko\u00a0tonova!',
    matching: 'Traženje nije uspjelo. Probaj otpjevati kraću\u00a0frazu.',
    match:
      'Nema slične pjesme. Pjevaj malo jasnije ili probaj s\u00a0drugom\u00a0melodijom.',
  }),

  // ── The songs it found ──
  results: 'Najsličnije tvom pjevanju',
  noResults: 'Nema slične pjesme. Pokušaj\u00a0ponovo!',
  certain: 'Sigurna',
  high: 'Jaka',
  medium: 'Srednja',
  low: 'Slaba',
  weak: 'Vrlo slaba',
  library: 'Zbirka',
  practice: 'Vježbaj na ovoj melodiji',
} satisfies Translation<KaraokeSingMessages>)
