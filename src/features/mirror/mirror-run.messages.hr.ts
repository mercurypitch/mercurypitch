// ============================================================
// Voice Mirror's tasks, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md,
// section 4.9). A task is `korak` (`zadatak` is homework), and one of the four
// animated cards `primjer`, so the two counts never mix. The words for a type
// of voice are masculine whoever sings, so `poznati sopran` is said of a woman
// as well, and nothing here says "a singer".

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { MirrorRunMessages } from './mirror-run.messages'

export const MESSAGES = registerCatalog('i18n:mirror-run.hr', {
  // ── The overview, before the first run ──
  overviewTitle: 'Tri mala koraka, jedan otisak\u00a0glasa',
  overviewLede:
    'Pogledaj što te čeka. Pjevanje ukupno traje oko jedne minute, a\u00a0svaki korak počinje tek kad ti to\u00a0kažeš.',
  holdCard: 'Drži jedan ton',
  matchCard: 'Ponovi ton',
  overviewSays: select({
    'glide-down':
      'Onda klizi natrag, od najvišeg do najnižeg tona. Ista sirena, samo\u00a0obrnuto.',
    hold: 'Odaberi ton koji ti leži i\u00a0drži ga stabilno. Prsten se\u00a0sužava.',
    match: 'Poslušaj ton pa ga ponovi glasom, u\u00a0bilo kojoj\u00a0oktavi.',
  }),
  demo: 'Animirani primjer: {instruction}',
  showingStep: 'Primjer {n} od\u00a0{all}',
  letsGo: 'Krenimo',
  back: 'Natrag',

  // ── The microphone ──
  quietAdvice:
    'Zatvori druge aplikacije koje možda koriste mikrofon, pogledaj je li pristup mikrofonu dopušten u\u00a0pregledniku pa ponovi\u00a0provjeru.',

  // ── A task ──
  taskOf: 'Korak {n} od\u00a03',
  task: select({
    'glide-up': 'Klizi glasom prema\u00a0gore',
    'glide-down': 'Klizi glasom prema\u00a0dolje',
    hold: 'Drži ton',
    match: 'Ponovi ton',
  }),
  says: select({
    'glide-up':
      'Klizi glasom kao sirena, od najnižeg do najvišeg tona, dok glas ide sam\u00a0od\u00a0sebe.',
    'glide-down':
      'Sad klizi natrag, od najvišeg do najnižeg tona. Ista sirena, samo\u00a0obrnuto.',
    hold: 'Odaberi ton koji ti leži i\u00a0drži ga stabilno. Dok ga držiš, prsten se\u00a0sužava.',
    match: 'Poslušaj ton pa ga ponovi, u\u00a0bilo kojoj\u00a0oktavi.',
  }),
  noteOf: 'Ton {n} od\u00a0{all}',
  noteAgain: 'Ton {n} od\u00a0{all} nije se čuo. Pokušaj još\u00a0jednom!',
  imReady: 'Kreni',
  countIn: select({
    breath: 'Uzmi zraka.',
    first: 'Evo prvog tona.',
    keep: 'Zapamti taj ton.',
  }),
  done: 'Gotovo',
  weKeep: 'Sve dosad otpjevano se broji.',

  // ── Free Sing ──
  freeTitle: 'Slobodno pjevanje',
  freeSays:
    'Pjevaj što god želiš, 40\u00a0sekundi. Vrijedi i\u00a0ono što pjevaš pod tušem. Bez zadanih tonova i\u00a0bez ocjena: mjerimo što tvoj glas zaista\u00a0radi.',

  // ── The voice twin, after the second task ──
  twin: '{singer}: {who}, vrsta glasa kojoj je tvoj raspon najbliži. To je okvirni putokaz, a\u00a0ne\u00a0ocjena.',
  twinNoType:
    '{singer}: poznati glas one vrste kojoj je tvoj raspon najbliži. To je okvirni putokaz, a\u00a0ne\u00a0ocjena.',
  who: select({
    bass: 'poznati bas',
    'bass-baritone': 'poznati bas-\u2060bariton',
    baritone: 'poznati bariton',
    tenor: 'poznati tenor',
    alto: 'poznati alt',
    'mezzo-soprano': 'poznati mezzosopran',
    soprano: 'poznati sopran',
  }),
  addAccuracy: 'Izmjeri moju točnost',
  fiveNotes: 'Pet kratkih tonova za ponavljanje (oko\u00a0jedne\u00a0minute).',
  copyLink: 'Kopiraj poveznicu na moj glas\u00a0blizanac',
} satisfies Translation<MirrorRunMessages>)
