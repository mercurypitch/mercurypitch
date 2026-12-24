// ============================================================
// Voice Constellation, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// A famous singer is `eine berühmte Stimme`, and a saved match a
// `Stimmzwilling`, masculine whoever the singer is. The map is `die
// Sternkarte`: a `Karte` alone is a card, and the page is full of them. What
// a match does to a portrait is `enthüllen`: nothing here is won or paid for.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { VoiceConstellationMessages } from './voice-constellation.messages'

export const MESSAGES = registerCatalog('i18n:constellation.de', {
  // ── The top of the page ──
  journey: 'Deine gespeicherten Stimmabdrücke',
  title: 'Sieh, wo deine Stimme gelandet ist',
  lede: 'Jeder Stimmabdruck kann eine berühmte Stimme enthüllen, die zu deiner passt. Dein neuester gespeicherter Stimmzwilling leuchtet jetzt, frühere sind weiterhin auf deinem Weg zu sehen. Alle anderen bleiben hier ein Geheimnis.',

  // ── The panel under it: where the voice is now ──
  status: 'Stand deines Sternbilds',
  latest: 'Neuester Stimmabdruck',
  noMatch: 'Kein Stimmzwilling erfasst',
  // The names come after a colon, so that none has to take an ending.
  rangeStory: plural({
    one: 'Dein zuletzt gemessener Stimmumfang, {range}, überschneidet sich grob mit dieser Stimmlage: {voices}. Stimmlagen sind eine Orientierung beim Entdecken, keine Diagnose und keine Rangfolge.',
    other:
      'Dein zuletzt gemessener Stimmumfang, {range}, überschneidet sich grob mit diesen Stimmlagen: {voices}. Stimmlagen sind eine Orientierung beim Entdecken, keine Diagnose und keine Rangfolge.',
  }),
  rangeNone:
    'Die Stimmlagen unten sind eine grobe Orientierung beim Entdecken, keine Diagnose und keine Rangfolge.',
  savedMatches: plural({
    one: 'gespeicherter Stimmzwilling',
    other: 'gespeicherte Stimmzwillinge',
  }),
  waiting: select({
    loading: 'Gespeicherter Verlauf wird geprüft\u00a0…',
    error: 'Verlauf nicht verfügbar',
  }),
  waitingText: select({
    loading:
      'Deine enthüllten Porträts erscheinen, sobald der Verlauf dieses Kontos geladen ist.',
    error:
      'Solange der gespeicherte Verlauf nicht geprüft werden kann, wird kein Porträt enthüllt.',
  }),

  // ── Notices over the map ──
  restoring: 'Deine gespeicherten Stimmzwillinge werden geladen\u00a0…',
  failedLead:
    'Deine gespeicherten Stimmzwillinge konnten nicht geladen werden.',
  failedText:
    'Die ganze Sternkarte ist noch da. Alle Porträts bleiben verborgen, bis dein Verlauf verfügbar ist.',
  tryAgain: 'Noch mal versuchen',
  emptyLead: 'Dein Sternbild wartet auf dich.',
  emptyText:
    'Miss deine Stimme in Voice Mirror, um deinen ersten Stimmzwilling zu enthüllen.',
  makeVoiceprint: 'Stimmabdruck erstellen',

  // ── The map ──
  lowToHigh: 'Von tief nach hoch',
  map: 'Dein Sternbild der Stimmen',
  mapKey: 'Was die Farben bedeuten',
  key: select({ current: 'Jetzt', past: 'Früher', mystery: 'Geheim' }),
  bandRange: '{range} · grobe Orientierung',

  // ── A singer's card on the map ──
  // The pill has 19 characters, and the card under it says `Zwilling` too.
  state: select({
    current: 'Jetziger Zwilling',
    past: 'Früherer Zwilling',
    unmatched: 'Geheimes Porträt',
    loading: 'Verlauf lädt\u00a0…',
    error: 'Nicht verfügbar',
  }),
  portrait: select({
    current: '{name}, jetziger Stimmzwilling',
    past: '{name}, früherer Stimmzwilling',
  }),
  matched: 'Enthüllt am {date}',
  hidden: select({
    unmatched: 'Wird enthüllt, wenn Voice Mirror diesen Zwilling findet.',
    loading: 'Deine gespeicherten Zwillinge werden geprüft.',
    error: 'Der gespeicherte Verlauf ist nicht verfügbar.',
  }),
  openPortrait: 'Details zum Porträt von {name} öffnen',

  // ── A portrait's details, over the page ──
  caricature:
    'Gezeichnete Karikatur von {name} im Sternenhimmel-Stil von Mercury Pitch',
  closeDetails: 'Details zum Porträt schließen',
  matchStory: select({
    current:
      'Das ist dein neuester gespeicherter Stimmzwilling aus Voice Mirror.',
    past: 'Dieses Porträt bleibt enthüllt, weil Voice Mirror diesen Stimmzwilling schon früher gespeichert hat.',
  }),
  neighborhood: 'Ungefähre Stimmlage',
  referenceRange: 'Umfang zum Vergleich',
  broadGuide: 'Grobe Orientierung',
  revealed: 'Enthüllt',
  placed:
    'Mercury Pitch ordnet diese berühmte Stimme grob beim {voice} ein. Die Stimmlage ist ein spielerischer Anhaltspunkt und kein gemessener Umfang dieser Stimme.',
  browse: 'Enthüllte Porträts durchblättern',
  previous: 'Zurück',
  position: plural({
    one: '{position} von {n} enthüllten Porträt',
    other: '{position} von {n} enthüllten Porträts',
  }),
  next: 'Weiter',
  makeAnother: 'Noch einen Stimmabdruck erstellen',
  openingMirror: 'Voice Mirror wird geöffnet\u00a0…',

  // ── Matches with a singer the map no longer has ──
  olderEyebrow: 'Nicht mehr in dieser Ausgabe',
  older: 'Stimmzwillinge aus früheren Ausgaben',
  olderText: plural({
    one: 'Diese Namen gehören zu deinem gespeicherten Verlauf, stehen aber nicht auf der jetzigen Sternkarte mit {n} berühmten Stimme.',
    other:
      'Diese Namen gehören zu deinem gespeicherten Verlauf, stehen aber nicht auf der jetzigen Sternkarte mit {n} berühmten Stimmen.',
  }),
  olderState: select({
    current: 'Jetziger Stimmzwilling',
    past: 'Früherer Stimmzwilling',
  }),

  // ── The gallery on the website, where every portrait is open ──
  galleryEyebrow: 'Die öffentliche Porträtgalerie',
  gallery: 'Neugierig auf die Gesichter, die noch im Schatten liegen?',
  galleryText:
    'Sieh dir alle Porträts an und erfahre, wie Voice Mirror aus einem gemessenen Stimmumfang einen spielerischen Anhaltspunkt macht.',
  galleryLink: 'Ganze Galerie ansehen',
  privacy:
    'Geheime Porträts werden in dieser Ansicht nicht geladen. Was enthüllt wird, entscheidet dein gespeicherter Verlauf aus Voice Mirror, keine neue Vermutung.',
} satisfies Translation<VoiceConstellationMessages>)
