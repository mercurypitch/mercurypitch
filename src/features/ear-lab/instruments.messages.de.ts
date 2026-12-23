// ============================================================
// The Ear Lab's instruments, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { EarInstrumentsMessages } from './instruments.messages'

export const MESSAGES = registerCatalog('i18n:ear-instruments.de', {
  // ── The Desk ──
  desk: 'Mischpult',
  deskOnRow: 'Mischpult',

  // ── After a rating ──
  voice: '· Stimme {rating}',
  cleared: '· {value}',
  clearedValue: select({
    quarters: 'Viertel',
    eighths: 'Achtel',
    triplets: 'Triolen',
    sixteenths: 'Sechzehntel',
  }),

  // ── How each drill is answered ──
  answerHairline: 'Zwei Töne: welcher höher war',
  answerBeatHunt: 'Zwei Tonpaare: welches Paar Schwebungen hatte',
  answerHome: 'Eine Kadenz, ein Ton: Nenne die Stufe, mit Tippen oder gesungen',
  answerGravity: 'Einer von zwölf Tönen über einer festen Tonart: Nenne ihn',
  answerThePull: 'Zwei Stufen: welche stärker strebt',
  answerCadence:
    'Eine Akkordfolge auf der Gitarre: Benenne sie in römischen Ziffern',
  answerBassline:
    'Vier Grundtöne im Bass unter einer gehaltenen Tonika: Tippe sie nach',
  answerTheGrid: 'Sechs Klicks: welcher neben dem Raster lag',
  answerDrift:
    'Eine Reihe von Klicks: ob das Tempo stabil bleibt, eilt oder schleppt',
  answerLeap: 'Zwei Töne: Nenne das Intervall',
  answerStack:
    'Ein Akkord, jedes Mal mit einem anderen Grundton: Nenne den Akkordtyp',
  answerDesk:
    'Ein Mix: welches Band angehoben ist, welche Fassung mehr Tiefbass hat, welcher Klangfehler darin steckt',
  answerContour: 'Zwei schnelle Töne: höher, tiefer oder gleich hoch',
  answerEcho:
    'Eine Phrase in einer festen Tonart: Tippe sie in der richtigen Reihenfolge nach',
  answerSpan: 'Die Phrase wächst Ton für Ton: Wie viele behältst du?',
  answerPulse: 'Ein Takt Rhythmus: Dein erster Schlag startet deinen Takt',
  answerTheChart: 'Ein notierter Takt, dazu der Klick: Tippe ihn vom Blatt',
  answerSubdivide: 'Zwei Takte am Schlagzeug: Nenne die Taktart',
} satisfies Translation<EarInstrumentsMessages>)
