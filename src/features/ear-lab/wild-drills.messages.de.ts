// ============================================================
// Home, Echo and Bassline in the Wild, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// The Column is the mark in the glass: `die Marke im Glas`. Who sings in the
// song is `der Gesang`, never a man or a woman.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WildDrillsMessages } from './wild-drills.messages'

export const MESSAGES = registerCatalog('i18n:ear-wild-drills.de', {
  measures: '{faculty} · {key}',

  // `die 3 (Mi)`, `die ii`: a Stufe whose number comes first.
  inLine: 'die {degree}',

  // ── Home in the Wild ──
  homeDescription:
    'Die Tonart des Songs, aus seinem Gesang bestimmt. Ein Akkord legt sie fest, dann läuft der Song bis zu einem Ton, den der Gesang hält: Nenne die Stufe, auf der er landet, von eins bis sieben. Liegst du daneben, erklingt das Ende des Ausschnitts noch mal. Diese Übung hat eine eigene Wertung im Feldbuch und bewegt die Marke im Glas nie.',
  homePrompt: 'Auf welcher Stufe landet der Gesang?',
  homeAnswer: 'Welche Stufe der Tonart des Songs war das?',

  // ── Echo in the Wild ──
  echoDescription:
    'Ein Akkord legt die Tonart des Songs fest, dann erklingt eine Phrase aus dem Gesang: drei bis sechs Töne, die bei der Analyse gefunden wurden. Tippe sie auf der Tonleiter nach, in der richtigen Reihenfolge; 1′ zählt als 1, denn die Stufen des Songs werden innerhalb einer Oktave benannt. Liegst du daneben, erklingt die Phrase noch mal. Diese Übung hat eine eigene Wertung im Feldbuch und bewegt die Marke im Glas nie.',
  echoPrompt:
    'Eine Phrase aus dem Gesang. Gib sie in der richtigen Reihenfolge wieder.',
  echoSingNote:
    'Sing oder spiel die Phrase in deinem Tempo nach, sobald sie verklungen ist: Die Eingabe zeigt jeden Ton, den das Mikrofon hört, und deine Antwort endet nach einem Moment Stille von selbst oder mit „Fertig“. Gesungene Runden haben eine eigene Wertung.',

  // ── Bassline in the Wild ──
  basslineDescription:
    'Ein Akkord legt die Tonart des Songs fest, dann erklingen zwei seiner Akkorde (auf der Bassspur, wenn der Song eine hat). Der erste Grundton wird genannt; antworte mit der Stufe, zu der er gegangen ist. Liegst du daneben, erklingen die beiden noch mal. Diese Übung hat eine eigene Wertung im Feldbuch und bewegt die Marke im Glas nie.',
  basslinePrompt: 'Der Grundton bewegt sich. Zu welcher Stufe?',
  basslineAnswer: 'Der Grundton kam von {numeral}. Zu welcher Stufe ging er?',
} satisfies Translation<WildDrillsMessages>)
