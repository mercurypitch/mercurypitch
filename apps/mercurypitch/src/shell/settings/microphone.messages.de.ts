// ============================================================
// The Microphone screen, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). The
// Room noise row has 86 px here, so it says `Umgebung`; its own screen says
// `Umgebungsgeräusche`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { MicrophoneMessages } from './microphone.messages'

export const MESSAGES = registerCatalog(
  'i18n:microphone.de',
  {
    // ── The input card ──
    input: 'Eingang',
    microphone: 'Mikrofon',
    inUse: 'In Benutzung',
    closedIdle: 'Wird nur geöffnet, während du den Pegel prüfst',
    closedOpening: 'Wird geöffnet\u00a0…',
    closedUnavailable: 'Konnte gerade nicht geöffnet werden',
    mono: 'mono',
    stereo: 'stereo',
    accessAllowed: 'Zugriff erlaubt',

    // ── The level check ──
    levelCheck: 'Pegeltest',
    closedAsk: 'Das Mikrofon ist nur während des Tests offen.',
    closedAskUnavailable: 'Das Mikrofon konnte gerade nicht geöffnet werden.',
    checkLevel: 'Pegel prüfen',
    tryAgain: 'Noch mal versuchen',
    sayAtSingingVolume: 'Sag etwas, so laut, wie du singst.',
    peak: 'Spitze {db}\u00a0dB',
    peakBelow: 'Spitze unter {db}\u00a0dB',
    peakLabel: plural({
      one: 'Eingangspegel, Spitze bei {n} Dezibel',
      other: 'Eingangspegel, Spitze bei {n} Dezibel',
    }),
    peakLabelMinus: plural({
      one: 'Eingangspegel, Spitze bei minus {n} Dezibel',
      other: 'Eingangspegel, Spitze bei minus {n} Dezibel',
    }),
    peakLabelBelow: plural({
      one: 'Eingangspegel, unter minus {n} Dezibel',
      other: 'Eingangspegel, unter minus {n} Dezibel',
    }),

    // ── The latency ──
    latency: 'Latenz',
    notMeasured: 'Nicht gemessen',
    measured: 'Gemessen am {day}',
    notYetMeasuredOn: 'Über {route} noch nicht gemessen',
    measureFor: 'Latenz für {route} messen',
    measure: 'Latenz messen',
    measureAgain: 'Latenz noch mal messen',
    sheet: 'Latenz des Mikrofons',
    latencyIntro: select({
      phone:
        'Dein Handy braucht einen Moment, um einen Ton abzuspielen, und noch einen, um ihn aufzunehmen. Um diese Verzögerung kommt ein Ton, den du singst, später an als die Melodie. Hier spielt die App ein paar Klicks über den Lautsprecher ab, hört, wann sie zurückkommen, und misst die Verzögerung.',
      iPad: 'Dein iPad braucht einen Moment, um einen Ton abzuspielen, und noch einen, um ihn aufzunehmen. Um diese Verzögerung kommt ein Ton, den du singst, später an als die Melodie. Hier spielt die App ein paar Klicks über den Lautsprecher ab, hört, wann sie zurückkommen, und misst die Verzögerung.',
      tablet:
        'Dein Tablet braucht einen Moment, um einen Ton abzuspielen, und noch einen, um ihn aufzunehmen. Um diese Verzögerung kommt ein Ton, den du singst, später an als die Melodie. Hier spielt die App ein paar Klicks über den Lautsprecher ab, hört, wann sie zurückkommen, und misst die Verzögerung.',
    }),

    // ── The room ──
    roomNoise: 'Umgebung',
    autoCalibrate: 'Empfindlichkeit kalibrieren',
    autoCalibrateLine: 'Die App hört eine Sekunde zu und stellt „Umgebung“ ein',
    run: 'Starten',

    // ── Refused ──
    refusedLead: 'Der Zugriff auf das Mikrofon ist ausgeschaltet.',
    refusedRest:
      'Mercury Pitch kann dich erst hören, wenn du ihn in der App „Einstellungen“ erlaubst.',
    openSettings: 'Einstellungen öffnen',
    notAvailable: 'Nicht verfügbar',
  } satisfies Translation<MicrophoneMessages>,
  { sameAsEnglish: ['mono', 'stereo'] },
)
