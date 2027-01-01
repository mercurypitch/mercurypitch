// ============================================================
// Jam's sections in the side panel, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A peer is another singer in the room, `une personne`, and the host is the
// person who `anime la salle`: neither tells a man from a woman. A room holds
// a handful of singers, so `many` says what `other` says. The heading over
// the choice of microphone or instrument says what it decides: `Ton son` is
// one syllable said twice.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { JamRailMessages } from './jam-rail.messages'

export const MESSAGES = registerCatalog('i18n:jam-rail.fr', {
  // ── The room ──
  room: 'Salle',
  connected: plural({
    one: '{n} personne connectée',
    many: '{n} personnes connectées',
    other: '{n} personnes connectées',
  }),
  muted: '(silence)',

  // ── More headings ──
  sound: 'Ce qu’on entend de toi',
  network: 'Diagnostic réseau',

  // ── What the room sings ──
  songs: 'Chansons et exercices',
  nothingLoaded: 'Rien n’est chargé pour l’instant.',
  nowSinging: 'En ce moment dans la salle\u00a0: {song}.',
  hostPicks: 'La personne qui anime la salle choisit ce qu’on y\u00a0chante.',
} satisfies Translation<JamRailMessages>)
