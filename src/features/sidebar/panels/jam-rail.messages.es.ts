// ============================================================
// Jam's sections in the side panel, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A peer is another singer in the room, at a computer of their own:
// `una persona conectada`, whose gender nobody has to know. The host is `quien
// dirige la sala` for the same reason: `el anfitrión` is a man.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { JamRailMessages } from './jam-rail.messages'

export const MESSAGES = registerCatalog('i18n:jam-rail.es', {
  // ── The room ──
  room: 'Sala',
  connected: plural({
    one: '{n} persona conectada',
    many: '{n} de personas conectadas',
    other: '{n} personas conectadas',
  }),
  muted: '(silencio)',

  // ── More headings ──
  sound: 'Tu sonido',
  network: 'Diagnóstico de la red',

  // ── What the room sings ──
  songs: 'Canciones y ejercicios',
  nothingLoaded: 'Aún no hay nada cargado.',
  nowSinging: 'Ahora en la sala: {song}.',
  hostPicks: 'Quien dirige la sala elige lo que se canta.',
} satisfies Translation<JamRailMessages>)
