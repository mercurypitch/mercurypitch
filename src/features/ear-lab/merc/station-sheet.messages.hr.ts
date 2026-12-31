// ============================================================
// A station's sheet, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// What a drill asks is an infinitive on its row: `Prepoznati interval`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { StationSheetMessages } from './station-sheet.messages'

export const MESSAGES = registerCatalog('i18n:ear-station-sheet.hr', {
  // ── What a station measures, under its name ──
  measures: select({
    resolution: 'Najmanja razlika koju još\u00a0čuješ.',
    function: 'Gdje je ton u tonalitetu i kamo\u00a0teži.',
    shape: 'Razmak među tonovima i smjer\u00a0kretanja.',
    colour:
      'Kako zvuče akordi, sami i u nizu, i što miks mijenja u\u00a0zvuku.',
    time: 'Gdje je puls i koliko je\u00a0ravnomjeran.',
    wild: 'Iste vježbe, na pjesmama koje\u00a0pjevaš.',
  }),

  // ── Merc's line: which drill to start with, or what each one asks ──
  line: select({
    resolution:
      '„Za dlaku” je najfinije ravnalo na radnom stolu. Kreni od\u00a0njega.',
    function: '„Dom” ti pomaže i u pravim pjesmama. Kreni od\u00a0njega.',
    shape: '„Skok” imenuje razmak. „Gore ili dolje” pita samo za\u00a0smjer.',
    colour:
      'Vježba „Akordi” pušta jedan po jedan akord, „Kadenca” nekoliko zaredom. Mikseta uzima jednu od oglednih\u00a0pjesama.',
    // Drift and Subdivide are only listened to as well, so this says it of all
    // the others.
    time: 'U vježbama „Puls” i „Iz\u00a0nota” kuckaš. U ostalima samo\u00a0slušaš.',
    wild: 'Iz oglednih pjesama izdvojeni su tonovi na kojima se glas\u00a0zadržava.',
  }),

  // ── Tap, or sing or play ──
  answerBy: 'Kako odgovaraš',
  takeVoice: select({
    one: 'Može i na mikrofon: {drills}.',
    more: 'Može i na mikrofon: {drills}.',
  }),
  stayTapped: select({
    one: 'Samo na tipke: {drills}.',
    more: 'Samo na tipke: {drills}.',
  }),

  // ── The rows ──
  instruments: 'Vježbe',
  task: select({
    hairline: 'Prepoznati viši\u00a0ton',
    'beat-hunt': 'Naći treperenje',
    home: 'Prepoznati stupanj',
    gravity: 'Prepoznati bilo koji od dvanaest\u00a0tonova',
    'the-pull': 'Naći ton koji teži\u00a0jače',
    cadence: 'Prepoznati progresiju',
    bassline: 'Ponoviti temeljne tonove\u00a0redom',
    'the-grid': 'Naći klik izvan\u00a0ritma',
    drift: 'Čuti drži li se tempo, ubrzava ili\u00a0usporava',
    pulse: 'Ponoviti ritam',
    chart: 'Kuckati zapisani\u00a0takt',
    subdivide: 'Prepoznati mjeru',
    leap: 'Prepoznati interval',
    contour: 'Čuti ide li ton gore, dolje ili ostaje\u00a0isti',
    echo: 'Ponoviti frazu',
    span: 'Zapamtiti što dulju\u00a0frazu',
    stack: 'Prepoznati vrstu akorda',
    'desk-colour': 'Čuti promjene u miksu\u00a0pjesme',
  }),
  sungTask: select({
    echo: 'Otpjevati frazu',
    home: 'Otpjevati stupanj',
  }),
  rowStarts: 'Kreni s vježbom „{drill}”. {task}. {reading}.',
  rowStartsSung: 'Kreni s vježbom „{drill}” na mikrofon. {task}. {reading}.',
  rowSays: select({
    rating: 'Rejting {reading}',
    ratingSettling: 'Rejting {reading}, okvirno',
    readingSettling: '{reading}, okvirno',
  }),

  // ── The Field Book, on Wild's sheet ──
  noSongs: 'Još nema pjesama.',
  openKaraoke: 'Otvori sobu Karaoke',
  yourSongs: 'Tvoje pjesme',
} satisfies Translation<StationSheetMessages>)
