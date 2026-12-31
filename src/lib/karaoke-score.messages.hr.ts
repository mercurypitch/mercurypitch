// ============================================================
// The Karaoke room's score card, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). A
// take is a `snimka` here, since its sound is what the card keeps. The place
// that keeps it is always „Poslušaj svoj glas”.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeScoreMessages } from './karaoke-score.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-score.hr', {
  // ── The card ──
  title: 'Rezultat pjesme',
  closeScore: 'Zatvori rezultat',
  verdict: select({
    S: 'Izvanredno',
    A: 'Odlično otpjevano',
    B: 'Dobro otpjevano',
    C: 'Na dobrom putu',
    D: 'Vježbaj dalje',
  }),
  noScore: 'Ovaj put bez rezultata',
  noScoreWhy: select({
    song: 'Mikrofon je više čuo pjesmu nego tebe. Slušalice to\u00a0rješavaju.',
    little:
      'Mikrofon je čuo vrlo malo pjevanja. Približi se ili pjevaj malo\u00a0dulje.',
  }),
  accuracy: 'intonacija',
  notesHit: 'čisti tonovi',
  inTune: 'trenuci na tonu',
  deviation: 'prosječno odstupanje',
  preparing: 'Priprema snimke…',
  keep: 'Spremi u „Poslušaj svoj glas”',
  keeping: 'Spremanje snimke…',
  kept: 'Spremljeno u „Poslušaj svoj glas”',
  notNow: 'Ne sada',
  close: 'Zatvori',

  // ── What became of the replay ──
  replayHeading: 'Tvoje snimke, samo za tebe',
  replayPreparing:
    'Priprema se snimka tvog glasa, samo za tebe, na ovom\u00a0uređaju.',
  replayReady:
    'Snimka tvog glasa je gotova, bez efekata. Ništa se ne sprema dok je ti ne\u00a0spremiš.',
  replayKeeping:
    'Snimka se sprema u „Poslušaj svoj glas”, na ovaj\u00a0uređaj.',
  replayKept:
    'Snimka je spremljena u „Poslušaj svoj glas”. Zvuk pjesme nije\u00a0spremljen.',
  replayNotKept:
    'Snimka nije spremljena. I\u00a0dalje je tu, ali samo\u00a0privremeno.',
  replayNoSpace: 'Na ovom uređaju nema dovoljno prostora za\u00a0snimku.',
  replayUnsupported: select({
    phone:
      'Rezultat vrijedi, ali ovaj telefon ne može pripremiti snimku za\u00a0slušanje.',
    iPad: 'Rezultat vrijedi, ali ovaj iPad ne može pripremiti snimku za\u00a0slušanje.',
    tablet:
      'Rezultat vrijedi, ali ovaj tablet ne može pripremiti snimku za\u00a0slušanje.',
  }),
  replayNotStarted:
    'Snimanje tvog glasa nije krenulo. Rezultat se svejedno\u00a0računa.',
  replayEmpty:
    'Rezultat vrijedi, ali tvoj glas nije snimljen. Provjeri odabrani mikrofon i\u00a0pokušaj\u00a0ponovo.',
  replayUnreadable: select({
    phone:
      'Rezultat vrijedi, ali snimka se na ovom telefonu nije mogla\u00a0pripremiti.',
    iPad: 'Rezultat vrijedi, ali snimka se na ovom iPadu nije mogla\u00a0pripremiti.',
    tablet:
      'Rezultat vrijedi, ali snimka se na ovom tabletu nije mogla\u00a0pripremiti.',
  }),
  takeKept:
    'Snimka tvog glasa je spremljena u „Poslušaj svoj glas”, na ovom\u00a0uređaju.',
} satisfies Translation<KaraokeScoreMessages>)
