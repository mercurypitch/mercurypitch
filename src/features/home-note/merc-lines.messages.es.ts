// ============================================================
// Merc's lines in Home note, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// Home is `la nota casa`, and `casa` where the English plays on the word.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { HomeNoteMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:home-note-merc.es', {
  // ── As the room opens (said aloud) ──
  introFeels:
    'La banda toca unos acordes y para. Canta la nota que suena a casa.',
  introKaraoke:
    'Como una canción tras su introducción: escucha los acordes, encuentra la nota casa y cántala.',
  introMatch:
    'Yo canto la nota casa después de la banda. Repítemela, en cualquier octava.',

  // ── After home was found (shown only) ──
  landedHome: 'Esa es la nota casa. Escucha cómo descansa en ella la banda.',
  landedThere: 'La has encontrado. Siguiente tonalidad.',
  quickStraight: 'A casa, a la primera.',
  quickEar: 'Tu oído ya la conocía.',

  // ── After a key missed (shown only): the band plays again, and Merc
  // sings home ──
  missedHere:
    'La nota casa era {note}. Escucha cómo descansa en ella el acorde.',
  missedClose: 'Casi. Este es el {note}, adonde querían llegar los acordes.',
  silentSing:
    'No te he oído. Cuando la banda pare, canta. La nota casa era {note}.',

  // ── At the result (said aloud) ──
  allHome:
    'Todas las tonalidades, en casa. Cuando te resulte fácil, prueba el siguiente nivel.',
  allHomeLast: 'Todas las tonalidades, en casa.',
  mostHome:
    'Una buena ronda. La próxima vez, tararea con los acordes: la nota casa es aquella en la que se apoyan.',
  someHome:
    'Cuantas más tonalidades escuchas, más fácil es encontrar la nota casa.',
  noneLearning:
    'Encontrar la nota casa lleva unas cuantas rondas. En el nivel Aprendiz, yo la canto primero y tú la repites.',
  bestNew: 'Nueva mejor marca en este nivel.',
  silentRun:
    'En esa ronda no he oído ninguna voz. Toca el micrófono cuando quieras.',
} satisfies Translation<HomeNoteMercMessages>)
