// ============================================================
// The microphone's latency, in German (de-DE): the wizard that measures it
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). A
// run of the wizard is a `Messung`: a `Runde` is a go at an exercise.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { MicLatencyMessages } from './mic-latency.messages'

export const MESSAGES = registerCatalog('i18n:mic-latency.de', {
  group: 'Messung der Mikrofonlatenz',
  title: 'Latenz des Mikrofons',
  close: 'Latenzmessung schließen',

  // ── Before a run ──
  intro: plural({
    one: 'Dein Gerät braucht einen Moment, um einen Ton abzuspielen, und noch einen, um ihn zu hören. Um diese Verzögerung kommt ein Ton, den du singst, zu spät an, und die Wertung gibt dir die Schuld daran. Hier spielt die App {n} Klick über deine Lautsprecher ab, hört, wann er zurückkommt, und misst die Verzögerung.',
    other:
      'Dein Gerät braucht einen Moment, um einen Ton abzuspielen, und noch einen, um ihn zu hören. Um diese Verzögerung kommt ein Ton, den du singst, zu spät an, und die Wertung gibt dir die Schuld daran. Hier spielt die App {n} Klicks über deine Lautsprecher ab, hört, wann sie zurückkommen, und misst die Verzögerung.',
  }),
  speakers:
    'Nimm Lautsprecher, keine Kopfhörer: Das Mikrofon muss die Klicks hören. Stell eine mittlere Lautstärke ein und sei die paar Sekunden still, die es dauert.',
  tvNote:
    'Am Fernseher: Halte dieses Gerät nah an dessen Lautsprecher und schalte die automatische Lautstärke des Fernsehers aus, falls er eine hat. Sonst gehen die Klicks vielleicht unter.',
  current: 'Für diesen Eingang sind derzeit {latency} eingestellt.',
  currentOnRoute:
    'Für diesen Eingang sind über {route} derzeit {latency} eingestellt.',
  currentNotOnRoute:
    'Für diesen Eingang sind derzeit {latency} eingestellt, aber noch nicht über {route} gemessen. Misst du jetzt, gilt der Wert nur für {route}.',
  start: 'Starten',
  clear: 'Ausgleich löschen',

  // ── During a run ──
  listening: 'Die App hört zu. Sei einen Moment still.',

  // ── After a run ──
  roundTrip: '{latency} hin und zurück',
  matched: plural({
    one: '{hits} von {n} Klick erkannt, Streuung {spread}\u00a0ms. Eine große Streuung heißt, dass es laut war und sich eine neue Messung lohnt.',
    other:
      '{hits} von {n} Klicks erkannt, Streuung {spread}\u00a0ms. Eine große Streuung heißt, dass es laut war und sich eine neue Messung lohnt.',
  }),
  matchedNoSpread: plural({
    one: '{hits} von {n} Klick erkannt. Eine große Streuung heißt, dass es laut war und sich eine neue Messung lohnt.',
    other:
      '{hits} von {n} Klicks erkannt. Eine große Streuung heißt, dass es laut war und sich eine neue Messung lohnt.',
  }),
  useThis: 'Wert übernehmen',
  measureAgain: 'Noch mal messen',
  tryAgain: 'Noch mal versuchen',

  // ── A run that went wrong ──
  nothingRecorded:
    'Es wurde nichts aufgenommen. Prüfe das Mikrofon und versuch es noch mal.',
  noMicrophone:
    'Das Mikrofon konnte nicht geöffnet werden. Erlaube den Zugriff auf das Mikrofon und versuch es noch mal.',
  moved:
    'Seit dieser Messung läuft der Ton über einen anderen Ausgang. Miss noch mal dort, wo du singen willst.',
  notHeard:
    'Die Klicks kamen nicht zurück. Nimm Lautsprecher statt Kopfhörer, mach lauter und prüfe, ob das Mikrofon stummgeschaltet ist.',
  tooFewHits:
    'Nur wenige Klicks ließen sich aus den Geräuschen heraushören. An einem leiseren Ort oder mit etwas mehr Lautstärke sollte es klappen.',
  outOfRange:
    'Die Werte passen nicht zusammen: Vermutlich hielt die App ein anderes Geräusch für einen Klick. Eine neue Messung lohnt sich.',
  noNumber: 'Die Messung ergab keinen brauchbaren Wert.',
  notHeardTv:
    'Die Klicks kamen nicht zurück. Prüfe, ob der Ton laut genug aus dem Fernseher kommt, halte dieses Gerät nah an dessen Lautsprecher und versuch es noch mal.',
  notHeardSpeaker:
    'Die Klicks kamen nicht zurück. Prüfe, ob der Ton laut genug aus dem Lautsprecher kommt, und versuch es noch mal.',
  tooFewHitsTv:
    'Nur wenige Klicks kamen klar vom Fernseher zurück. Halte dieses Gerät nah an dessen Lautsprecher, schalte die automatische Lautstärke des Fernsehers aus (oft „Auto Volume“ oder „AI Sound“ genannt) und versuch es noch mal.',
  tooFewHitsSpeaker:
    'Nur wenige Klicks kamen klar vom Lautsprecher zurück. Halte dieses Gerät nah daran, mach etwas lauter und versuch es noch mal.',
  theTv: 'Der Fernseher',
  theSpeaker: 'Der Lautsprecher',
  tooLate: select({
    airplay:
      '{from} spielt den Ton etwa {seconds}\u00a0s später ab. Das ist zu spät zum Mitsingen, deshalb wurde kein Wert gespeichert. Geht nur der Ton an den Fernseher, nimm stattdessen die Bildschirmsynchronisierung: Damit kommt das Bild mit dem Ton, und viel früher.',
    hdmi: '{from} spielt den Ton etwa {seconds}\u00a0s später ab. Das ist zu spät zum Mitsingen, deshalb wurde kein Wert gespeichert. Schalte den Spielmodus des Fernsehers ein, falls er einen hat, und versuch es noch mal.',
    bluetooth:
      '{from} spielt den Ton etwa {seconds}\u00a0s später ab. Das ist zu spät zum Mitsingen, deshalb wurde kein Wert gespeichert. Nimm stattdessen den eingebauten Lautsprecher oder einen mit Kabel.',
  }),

  // ── Notices, once the panel closes ──
  set: 'Latenz des Mikrofons für diesen Eingang: {number}\u00a0ms.',
  setOnRoute:
    'Latenz des Mikrofons für diesen Eingang über {route}: {number}\u00a0ms.',
  cleared: 'Ausgleich der Mikrofonlatenz gelöscht.',
  clearedOnRoute: 'Ausgleich der Mikrofonlatenz für {route} gelöscht.',
} satisfies Translation<MicLatencyMessages>)
