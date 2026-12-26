// ============================================================
// The Microphone screen, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). The
// noise of the place the singer is in is `le bruit`, never `la salle`: a
// room of the app's.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { MicrophoneMessages } from './microphone.messages'

export const MESSAGES = registerCatalog(
  'i18n:microphone.fr',
  {
    // ── The input card ──
    input: 'Entrée',
    microphone: 'Micro',
    inUse: 'En cours d’utilisation',
    closedIdle: 'Ne s’ouvre que pendant le test',
    closedOpening: 'Ouverture…',
    closedUnavailable: 'Impossible à ouvrir pour l’instant',
    mono: 'mono',
    stereo: 'stéréo',
    accessAllowed: 'accès autorisé',

    // ── The level check ──
    levelCheck: 'Test du micro',
    closedAsk: 'Le micro ne s’ouvre que pendant le test.',
    closedAskUnavailable: 'Le micro n’a pas pu s’ouvrir.',
    checkLevel: 'Tester le micro',
    tryAgain: 'Réessayer',
    sayAtSingingVolume: 'Dis quelque chose, aussi fort que quand tu chantes.',
    peak: 'Crête {db}\u00a0dB',
    peakBelow: 'Crête sous {db}\u00a0dB',
    peakLabel: plural({
      one: 'Niveau sonore, crête à {n} décibel',
      many: 'Niveau sonore, crête à {n} de décibels',
      other: 'Niveau sonore, crête à {n} décibels',
    }),
    peakLabelMinus: plural({
      one: 'Niveau sonore, crête à moins {n} décibel',
      many: 'Niveau sonore, crête à moins {n} de décibels',
      other: 'Niveau sonore, crête à moins {n} décibels',
    }),
    peakLabelBelow: plural({
      one: 'Niveau sonore, en dessous de moins {n} décibel',
      many: 'Niveau sonore, en dessous de moins {n} de décibels',
      other: 'Niveau sonore, en dessous de moins {n} décibels',
    }),

    // ── The latency ──
    latency: 'Latence',
    notMeasured: 'Non mesurée',
    measured: 'Mesurée le {day}',
    notYetMeasuredOn: 'Pas encore mesurée avec {route}',
    measureFor: 'Mesurer la latence avec {route}',
    measure: 'Mesurer la latence',
    measureAgain: 'Remesurer la latence',
    sheet: 'Latence du micro',
    latencyIntro: select({
      phone:
        'Ton téléphone met un instant à émettre un son, et un autre à l’entendre. À cause de ce délai, une note que tu chantes arrive en retard sur la mélodie. Ce test envoie quelques clics dans le haut-parleur, les écoute et mesure le délai.',
      iPad: 'Ton iPad met un instant à émettre un son, et un autre à l’entendre. À cause de ce délai, une note que tu chantes arrive en retard sur la mélodie. Ce test envoie quelques clics dans le haut-parleur, les écoute et mesure le délai.',
      tablet:
        'Ta tablette met un instant à émettre un son, et un autre à l’entendre. À cause de ce délai, une note que tu chantes arrive en retard sur la mélodie. Ce test envoie quelques clics dans le haut-parleur, les écoute et mesure le délai.',
    }),

    // ── The room ──
    roomNoise: 'Bruit',
    autoCalibrate: 'Calibrer la sensibilité',
    autoCalibrateLine:
      'L’app écoute la pièce pendant une seconde, puis règle «\u00a0Bruit\u00a0»',
    run: 'Lancer',

    // ── Refused ──
    refusedLead: 'L’accès au micro est désactivé.',
    // The device's own settings: an iPhone calls them `Réglages`, an Android
    // phone `Paramètres`, so the line quotes neither.
    refusedRest:
      'Mercury Pitch ne peut pas t’entendre tant que tu ne l’autorises pas dans les réglages de l’appareil.',
    openSettings: 'Ouvrir les réglages',
    notAvailable: 'Indisponible',
  } satisfies Translation<MicrophoneMessages>,
  { sameAsEnglish: ['mono'] },
)
