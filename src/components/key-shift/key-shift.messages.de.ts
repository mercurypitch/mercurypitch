// ============================================================
// The key a song is sung in, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KeyShiftMessages } from './key-shift.messages'

export const MESSAGES = registerCatalog('i18n:key-shift.de', {
  // ── The stepper ──
  key: 'Tonart',
  lower: 'Tonart tiefer stellen',
  raise: 'Tonart höher stellen',
  toOriginal: 'Zurück zur Originaltonart',
  atOriginal: 'Tonart 0, die Originaltonart',
  fromOriginal: 'Tonart {key}, zurück zur Originaltonart',
  stretched: 'Über ±4 Halbtöne hinaus kann die Musik künstlich klingen',
  findMyKey: 'Meine Tonart finden',
  findMyKeyTip: 'Den Song an deine Stimme anpassen',
  tryKey: '{key} ausprobieren',
  tryKeyName: 'Meine Tonart finden: {key} ausprobieren',
  fits: plural({
    one: 'Mit {n} Halbton passt der Song zu deiner Stimme',
    other: 'Mit {n} Halbtönen passt der Song zu deiner Stimme',
  }),
  fitsLower: plural({
    one: 'Mit {n} Halbton passt der Song zu deiner Stimme, eine Oktave tiefer gesungen als notiert',
    other:
      'Mit {n} Halbtönen passt der Song zu deiner Stimme, eine Oktave tiefer gesungen als notiert',
  }),
  fitsHigher: plural({
    one: 'Mit {n} Halbton passt der Song zu deiner Stimme, eine Oktave höher gesungen als notiert',
    other:
      'Mit {n} Halbtönen passt der Song zu deiner Stimme, eine Oktave höher gesungen als notiert',
  }),
  keyName: select({ major: '{note}-\u2060Dur', minor: '{note}-\u2060Moll' }),
  unavailable: 'Die Tonart lässt sich gerade nicht ändern',

  // ── Which is your voice? ──
  voiceTitle: 'Welche Stimme ist deine?',
  voiceHint:
    '„Meine Tonart finden“ legt den Song in deinen Stimmumfang. Wähle die Stimme, die deiner am nächsten kommt.',
  voiceFitsOwn:
    'Die Originaltonart passt schon zu deiner Stimme. Wähle eine andere Stimme, um eine andere Tonart auszuprobieren.',
  voiceFits:
    'Tonart {key} passt schon zu deiner Stimme. Wähle eine andere Stimme, um eine andere Tonart auszuprobieren.',
  backToOriginal: 'Zur Originaltonart',
  cancel: 'Abbrechen',

  // ── What Find my key says ──
  finding: 'Zuerst wird die Melodie gesucht. Das dauert einen Moment.',
  noMelodyHere:
    '„Meine Tonart finden“ braucht die Melodie des Songs, und die lässt sich auf diesem Gerät nicht finden. Stell die Tonart stattdessen mit − und + ein.',
  stillLoading:
    'Der Song lädt noch. Tippe noch mal auf „Meine Tonart finden“, sobald er läuft.',
  noMelody:
    'Im Gesang wurde keine Melodie gefunden, deshalb behält der Song seine Tonart.',
  moved: 'Tonart {key} passt zu deiner Stimme.',
  alreadyOwn: 'Die Originaltonart passt schon zu deiner Stimme.',
  already: 'Tonart {key} passt schon zu deiner Stimme.',
  keptOwn:
    'Die Originaltonart passt zu deiner Stimme. Du hast die Tonart inzwischen selbst geändert, deshalb bleibt es bei deiner Wahl.',
  kept: 'Tonart {key} passt zu deiner Stimme. Du hast die Tonart inzwischen selbst geändert, deshalb bleibt es bei deiner Wahl.',
} satisfies Translation<KeyShiftMessages>)
