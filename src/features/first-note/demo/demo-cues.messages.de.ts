// ============================================================
// First note's demo, in German (de-DE): its tips
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { FirstNoteDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:first-note-demo.de', {
  band: 'Der Song läuft bis zum Einsatz des Gesangs und zählt auf den letzten vier Zählzeiten ein.',
  turn: 'Dann setz auf dem ersten Ton des Gesangs ein. Du hörst nur die Band.',
  low: 'Dieser Einsatz lag eine Stufe unter dem ersten Ton des Gesangs.',
  sings: 'Der Ton wurde nicht getroffen. Hör zu: Merc singt ihn.',
  lands:
    'Auf dem ersten Ton des Gesangs, im Lichtstreifen gehalten: getroffen.',
} satisfies Translation<FirstNoteDemoMessages>)
