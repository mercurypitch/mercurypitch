// ============================================================
// Break glass with your voice, the room, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md, section
// 4.8). A rep is a `krug`, one go at the exercise, and a take, the recording of
// it, a `snimka`: it has its sound. The glass `titra`, it shakes: `rezonancija` is
// what one goes to the hospital for. How whole it still is, is `staklo`, 64 %.
//
// The singer has no gender here, so nobody `je pjevao`: the note is caught, the
// voice is heard, and "I'm ready" is what the button does, `Kreni`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassRoomMessages } from './glass-room.messages'

export const MESSAGES = registerCatalog('i18n:glass-room.hr', {
  // ── In a corner of every screen but the first ──
  privacyName: 'Privatnost: što se događa sa zvukom s tvog mikrofona',
  privacy:
    'Privatnost je ugrađena od početka: zvuk s tvog mikrofona uvijek ostaje na ovom uređaju. Analiza se odvija u tvom pregledniku. Snimke koje ne spremiš nestaju kad odeš, a u lokalnu povijest „Poslušaj svoj glas” snimka dolazi samo kad odabereš „Spremi”. Tvoji rezultati ostaju na\u00a0uređaju.',

  // ── At the foot of the page ──
  poweredBy: 'Pokreće TypeGPU',
  opening: select({
    mirror: 'Otvaranje stranice Voice Mirror…',
    karaoke: 'Otvaranje stranice Karaoke Night…',
  }),

  // ── Finding the singer's note ──
  ceilingTitle: 'Nađi svoj najviši\u00a0ton',
  ceilingHow:
    'Klizi glasom od dubokih do visokih tonova, kao sirena. Staklo se ugađa prema\u00a0tebi.',
  glideAgain: 'Nije se čulo dovoljno. Još jednom, malo dulje i\u00a0glasnije.',
  lowToHigh: 'duboko → visoko',
  ready: 'Kreni',
  level: 'Razina ulaznog zvuka',
  unheardTitle: 'Nije se čulo dovoljno',
  unheardWays: 'Obično pomogne tiše mjesto ili malo glasnije\u00a0pjevanje.',
  startOver: 'Kreni ispočetka',

  // ── The glass has its note ──
  ringsAt: 'ovo staklo titra na',
  mapped: 'Prema onome što se čulo, {ringsAt}',
  pour: 'Uhvati ton, drži ga i pjevaj punim glasom. Svako „zamalo” slabi\u00a0staklo.',

  // ── A rep ──
  rep: 'Krug {n}',
  reach: 'Uhvati {note} i drži ga stabilno.',
  rest: 'Odmori glas. Bolje stabilno nego glasno.',
  endSession: 'Završi vježbanje',

  coach: select({
    start: 'Pjevaj staklu',
    breathe: 'Uzmi zraka. Staklo te sluša.',
    steady: 'To je to. Drži ga stabilno.',
    locked: 'Na tonu. Samo tako, punim glasom.',
    up: 'Popni se do zlatne linije.',
    down: 'Spusti se do zlatne linije.',
    flat: '{cents} prenisko. Ciljaj malo više.',
    sharp: '{cents} previsoko. Ciljaj malo niže.',
  }),

  offset: 'Odstupanje',
  resonance: 'Titranje',
  integrity: 'Staklo',
  repName: 'Krug',
  onNote: 'čisto',
  farOff: select({ low: 'nisko', high: 'visoko' }),

  // ── After a rep ──
  heardTitle: 'Ovo si ti',
  heardHow: 'Vježba je navići se na svoj glas. Podesi zvuk.',
  gapTitle: 'Sad znaš taj ton',
  gapHow: 'Poslušaj snimke, podesi zvuk i ne žuri.',
  singAgain: 'Još jedan krug',
} satisfies Translation<GlassRoomMessages>)
