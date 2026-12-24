// ============================================================
// What counts where, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
//
// `ranked` and `notRanked` say `Bestenliste` here. The Legend room's `Ohne
// Wertung` would stand right over "Gewertet wird nur für dich".

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WhatCountsMessages } from './what-counts.messages'

export const MESSAGES = registerCatalog('i18n:what-counts.de', {
  title: 'Was wo zählt',
  lede: 'Alles, was du singst und was gewertet wird, ist eine Runde. Es gibt vier Arten. Gezählt werden alle zusammen, und an der Farbe erkennst du überall, welche Art es ist.',

  ranked: 'Mit Bestenliste',
  notRanked: 'Ohne Bestenliste',

  // ── The four chapters ──
  compared: 'Warum manche Runden in keiner Bestenliste stehen',
  comparedText:
    'Eine Bestenliste sagt nur etwas aus, wenn alle dasselbe gesungen haben. Beim Singen hast du die Melodie selbst gewählt, und eine Übung hast du so oft wiederholt, wie du wolltest. Zwischen zwei Personen lässt sich deshalb beides nicht vergleichen. Gewertet wird beides für dich, und beides zählt trotzdem für deine Serie, deine Abzeichen und deine Gesamtzahlen.',
  counted: 'Wo deine Runden gezählt werden',
  countedText:
    'Wenn du angemeldet bist, zählen deine Runden für dein ganzes Konto, auf jedem Gerät, auf dem du dich anmeldest. Wenn du abgemeldet bist, zählen die App und jeder Browser für sich. Erst beim Anmelden werden die Zahlen zusammengeführt.',
  published: 'Veröffentlichen zählt nicht als Runde',
  publishedText:
    'Die Ergebnisse in der Community sind Kopien beendeter Runden, und die Melodien sind Stücke, die du geteilt hast. Wer ein Ergebnis veröffentlicht oder ansieht, fügt damit keinem Verlauf eine Runde hinzu. Veröffentlichte Ergebnisse und Melodien werden getrennt von deinen Runden gezählt.',
  trend: 'Wenn der Trend der Ergebnisse leer bleibt',
  trendText:
    'Die Trendlinie entsteht nur aus Runden, zu denen die Tonhöhe Ton für Ton gespeichert ist. Deshalb braucht sie manchmal ein paar Runden mehr als die Zählung. Auf die Zählung hat das keinen Einfluss: Jede Runde, die du gesungen hast, ist mitgezählt.',
} satisfies Translation<WhatCountsMessages>)
