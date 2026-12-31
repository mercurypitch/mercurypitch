// ============================================================
// Voice Mirror's start screens, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md,
// section 4.9). The page measures a voice: `messen`, `die Messung`. A `Test`
// is a school's or a doctor's. A famous singer is `eine berühmte Stimme`, and
// in the title of that door, where the word would take a third line, `Welche
// Stimme`: the button and the text under it say `berühmte`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { MirrorStartMessages } from './mirror-start.messages'

export const MESSAGES = registerCatalog('i18n:mirror-start.de', {
  // ── The doors ──
  headline: select({
    'vocal-range': 'Finde deinen {lit}',
    'voice-type': 'Finde deine {lit}',
    'singer-match': 'Wer singt in {lit}',
    'voice-mirror': 'Triff deinen {lit}',
    'free-sing': 'Sing {lit}',
  }),
  lit: select({
    'vocal-range': 'Stimmumfang.',
    'voice-type': 'Stimmlage.',
    'singer-match': 'deinem Stimmumfang?',
    'voice-mirror': 'Stimmzwilling.',
    'free-sing': 'einfach los.',
  }),
  lede: select({
    'vocal-range':
      'Gleite mit der Stimme vom tiefsten bis zum höchsten Ton, den du bequem singen kannst. Dein Ergebnis zeigt zuerst die beiden Töne, ihren Abstand in Halbtönen und eine grobe Orientierung für deine Stimmlage. Danach messen wir in zwei kurzen Aufgaben Genauigkeit und\u00a0Stabilität.',
    'voice-type':
      'Gleite mit der Stimme vom tiefsten bis zum höchsten Ton, den du bequem singen kannst. Dein Ergebnis zeigt, mit welcher von sechs Stimmlagen, vom Bass bis zum Sopran, sich dein Stimmumfang am stärksten überschneidet: eine Orientierung, kein Urteil. Danach messen wir in zwei kurzen Aufgaben Genauigkeit und\u00a0Stabilität.',
    'singer-match':
      'Gleite mit der Stimme vom tiefsten bis zum höchsten Ton, den du bequem singen kannst, und wieder zurück. Wir messen, welche Töne du wirklich erreichst, ordnen deinen Stimmumfang einer von sechs Stimmlagen zu und stellen dir eine berühmte Stimme dieser Stimmlage vor, auf einer Karte zum Behalten oder\u00a0Teilen.',
    'voice-mirror':
      'Drei kurze Aufgaben zum Singen: Wir messen deinen Stimmumfang, stellen dir eine berühmte Stimme mit deiner Stimmlage vor und zeichnen aus deiner Stimme einen Stimmabdruck, den du teilen\u00a0kannst.',
    'free-sing':
      'Vierzig Sekunden lang, was du willst. Auch der Song aus der Dusche zählt. Keine Zieltöne, keine Punkte: Wir messen, welchen Stimmumfang du wirklich nutzt, zu welchem Ton du immer wieder zurückkommst und wie lange du am Stück\u00a0singst.',
  }),
  start: select({
    'vocal-range': 'Meinen Stimmumfang messen',
    'voice-type': 'Meine Stimmlage finden',
    'singer-match': 'Berühmte Stimme finden',
    'voice-mirror': 'Meinen Stimmzwilling finden',
    'free-sing': 'Einfach lossingen\u00a0·\u00a040\u00a0s',
  }),
  howItWorks: select({
    'vocal-range': 'So funktioniert die Messung',
    'voice-type': 'So funktioniert die Messung',
    'singer-match': 'So funktioniert der Vergleich',
    'voice-mirror': 'So funktioniert es',
    'free-sing': 'So funktioniert es',
  }),
  breakGlass: 'Zerbrich Glas mit deiner Stimme',

  // ── The "i" in the corner ──
  privacy: 'Datenschutz: was mit deinen Audiodaten passiert',
  onlyYou: 'Nur du kannst dich hören.',
  analyzedHere: 'Die Analyse läuft direkt hier in deinem\u00a0Browser.',

  // ── A voiceprint that somebody sent ──
  sentToYou: 'Das hat dir jemand geschickt',
  twinOf: '{singer} ist der Stimmzwilling von {name}',
  theirTwin: 'Stimmzwilling: {singer}',
  voiceprintOf: 'Der Stimmabdruck von {name}',
  theirVoiceprint: 'Ein Stimmabdruck',
  octaves: plural({ one: '{n} Oktave', other: '{n} Oktaven' }),
  semitones: plural({ one: '{n} Halbton', other: '{n} Halbtöne' }),
  firstStep:
    'Sing ein paar Töne: Wir messen deinen Stimmumfang und stellen dir eine berühmte Stimme mit deiner Stimmlage\u00a0vor.',
  secondStep:
    'Sing etwa eine Minute weiter, dann messen wir auch Genauigkeit und Stabilität. So hast du ein Ergebnis, das du beim nächsten Mal übertreffen kannst.',
  meetYours: 'Meine Stimme kennenlernen',
} satisfies Translation<MirrorStartMessages>)
