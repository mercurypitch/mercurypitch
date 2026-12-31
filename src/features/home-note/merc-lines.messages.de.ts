// ============================================================
// Merc's lines in Home note, in German (de-DE)
// ============================================================
//
// Merc speaks English; his bubble shows these. Each keeps the English
// order and about its length, so it reads while he speaks. The words and
// the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { HomeNoteMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:home-note-merc.de', {
  // ── As the room opens (said aloud) ──
  introFeels:
    'Die Band spielt ein paar Akkorde und stoppt. Sing den Ton, der sich nach Zuhause anfühlt.',
  introKaraoke:
    'Wie nach dem Intro eines Songs: Hör dir die Akkorde an, finde den Zuhause-\u2060Ton und sing ihn.',
  introMatch:
    'Nach der Band singe ich den Zuhause-\u2060Ton. Sing ihn mir nach, egal in welcher Oktave.',

  // ── After home was found (shown only) ──
  landedHome:
    'Das ist der Zuhause-\u2060Ton. Hör, wie die Band darauf ankommt.',
  landedThere: 'Du hast ihn gefunden. Nächste Tonart.',
  quickStraight: 'Direkt nach Hause, auf Anhieb.',
  quickEar: 'Dein Gehör kannte ihn schon.',

  // ── After a key missed (shown only): the band plays again, and Merc
  // sings home ──
  missedHere:
    'Der Zuhause-\u2060Ton war {note}. Hör, wie der Akkord darauf ankommt.',
  missedClose: 'Nicht ganz. Das ist {note}: Dorthin wollten die Akkorde.',
  silentSing:
    'Ich habe dich nicht gehört. Wenn die Band stoppt, sing. Der Zuhause-\u2060Ton war {note}.',

  // ── At the result (said aloud) ──
  allHome:
    'In jeder Tonart nach Hause gefunden. Wenn es dir leichtfällt, probier das nächste Level.',
  allHomeLast: 'In jeder Tonart nach Hause gefunden.',
  mostHome:
    'Eine gute Runde. Summ nächstes Mal mit: Das Zuhause ist der Ton, zu dem die Akkorde streben.',
  someHome: 'Das Zuhause findest du leichter, je mehr Tonarten du hörst.',
  noneLearning:
    'Das braucht ein paar Runden. Auf dem Level „Einstieg“ singe ich den Zuhause-\u2060Ton vor, du singst ihn nach.',
  bestNew: 'Ein neuer Bestwert auf diesem Level.',
  silentRun:
    'Diesmal habe ich keine Stimme gehört. Tippe auf das Mikrofon, sobald du so weit bist.',
} satisfies Translation<HomeNoteMercMessages>)
