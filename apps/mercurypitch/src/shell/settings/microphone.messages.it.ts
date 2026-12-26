// ============================================================
// The Microphone screen, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). The
// noise of the place the singer is in is `il rumore`, never `la stanza`: a
// room of the app's.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { MicrophoneMessages } from './microphone.messages'

export const MESSAGES = registerCatalog(
  'i18n:microphone.it',
  {
    // ── The input card ──
    input: 'Ingresso',
    microphone: 'Microfono',
    inUse: 'In uso',
    closedIdle: 'Si accende solo durante il\u00a0test',
    closedOpening: 'Accensione…',
    closedUnavailable: 'Non si è acceso',
    mono: 'mono',
    stereo: 'stereo',
    accessAllowed: 'accesso consentito',

    // ── The level check ──
    levelCheck: 'Test del microfono',
    closedAsk: 'Il microfono si accende solo durante il\u00a0test.',
    closedAskUnavailable: 'Il microfono non si è acceso.',
    checkLevel: 'Prova il microfono',
    tryAgain: 'Riprova',
    sayAtSingingVolume: 'Di’ qualcosa, forte come quando\u00a0canti.',
    peak: 'Picco {db}\u00a0dB',
    peakBelow: 'Picco sotto {db}\u00a0dB',
    peakLabel: plural({
      one: 'Livello in ingresso, picco a {n}\u00a0decibel',
      many: 'Livello in ingresso, picco a {n}\u00a0di decibel',
      other: 'Livello in ingresso, picco a {n}\u00a0decibel',
    }),
    peakLabelMinus: plural({
      one: 'Livello in ingresso, picco a meno {n}\u00a0decibel',
      many: 'Livello in ingresso, picco a meno {n}\u00a0di decibel',
      other: 'Livello in ingresso, picco a meno {n}\u00a0decibel',
    }),
    peakLabelBelow: plural({
      one: 'Livello in ingresso, sotto meno {n}\u00a0decibel',
      many: 'Livello in ingresso, sotto meno {n}\u00a0di decibel',
      other: 'Livello in ingresso, sotto meno {n}\u00a0decibel',
    }),

    // ── The latency ──
    latency: 'Latenza',
    notMeasured: 'Non misurata',
    measured: 'Misurata: {day}',
    notYetMeasuredOn: 'Non ancora misurata con {route}',
    measureFor: 'Misura la latenza con\u00a0{route}',
    measure: 'Misura la latenza',
    measureAgain: 'Misura di nuovo la latenza',
    sheet: 'Latenza del microfono',
    latencyIntro: select({
      phone:
        'Il tuo telefono impiega un attimo a riprodurre un suono e un altro a sentirlo. Per via di questo ritardo, una nota che canti arriva tardi rispetto alla melodia. Questo test fa sentire alcuni clic dall’altoparlante, li ascolta e misura il\u00a0ritardo.',
      iPad: 'Il tuo iPad impiega un attimo a riprodurre un suono e un altro a sentirlo. Per via di questo ritardo, una nota che canti arriva tardi rispetto alla melodia. Questo test fa sentire alcuni clic dall’altoparlante, li ascolta e misura il\u00a0ritardo.',
      tablet:
        'Il tuo tablet impiega un attimo a riprodurre un suono e un altro a sentirlo. Per via di questo ritardo, una nota che canti arriva tardi rispetto alla melodia. Questo test fa sentire alcuni clic dall’altoparlante, li ascolta e misura il\u00a0ritardo.',
    }),

    // ── The room ──
    roomNoise: 'Rumore',
    autoCalibrate: 'Calibra la sensibilità',
    autoCalibrateLine:
      'L’app ascolta per un secondo il rumore intorno a te, poi imposta\u00a0“Rumore”',
    run: 'Avvia',

    // ── Refused ──
    refusedLead: 'L’accesso al microfono è disattivato.',
    // Both phones call their own settings so.
    refusedRest:
      'Mercury Pitch non può sentirti finché non consenti l’accesso nell’app\u00a0“Impostazioni”.',
    openSettings: 'Apri le impostazioni',
    notAvailable: 'Non disponibile',
  } satisfies Translation<MicrophoneMessages>,
  { sameAsEnglish: ['mono', 'stereo'] },
)
