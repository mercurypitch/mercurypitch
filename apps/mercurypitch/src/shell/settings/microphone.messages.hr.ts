// ============================================================
// The Microphone screen, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// `notAvailable` and `notMeasured` agree with their rows, `ulaz` and
// `latencija`. The way the sound leaves the device stands before a colon or
// after one, so its name takes no ending.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { MicrophoneMessages } from './microphone.messages'

export const MESSAGES = registerCatalog(
  'i18n:microphone.hr',
  {
    // ── The input card ──
    input: 'Ulaz',
    microphone: 'Mikrofon',
    inUse: 'U upotrebi',
    closedIdle: 'Uključuje se samo dok traje\u00a0provjera',
    closedOpening: 'Uključivanje…',
    closedUnavailable: 'Nije se uključio',
    mono: 'mono',
    stereo: 'stereo',
    accessAllowed: 'pristup dopušten',

    // ── The level check ──
    levelCheck: 'Provjera mikrofona',
    closedAsk: 'Mikrofon se uključuje samo dok traje\u00a0provjera.',
    closedAskUnavailable: 'Mikrofon se nije uključio.',
    checkLevel: 'Isprobaj mikrofon',
    tryAgain: 'Pokušaj ponovo',
    sayAtSingingVolume: 'Reci nešto, glasno kao kad\u00a0pjevaš.',
    peak: 'Najviše {db}\u00a0dB',
    peakBelow: 'Ispod {db}\u00a0dB',
    peakLabel: plural({
      one: 'Razina ulaznog zvuka, najviše {n}\u00a0decibel',
      few: 'Razina ulaznog zvuka, najviše {n}\u00a0decibela',
      other: 'Razina ulaznog zvuka, najviše {n}\u00a0decibela',
    }),
    peakLabelMinus: plural({
      one: 'Razina ulaznog zvuka, najviše minus {n}\u00a0decibel',
      few: 'Razina ulaznog zvuka, najviše minus {n}\u00a0decibela',
      other: 'Razina ulaznog zvuka, najviše minus {n}\u00a0decibela',
    }),
    // After "ispod" the counted word is in the genitive.
    peakLabelBelow: plural({
      one: 'Razina ulaznog zvuka, ispod minus {n}\u00a0decibela',
      few: 'Razina ulaznog zvuka, ispod minus {n}\u00a0decibela',
      other: 'Razina ulaznog zvuka, ispod minus {n}\u00a0decibela',
    }),

    // ── The latency ──
    latency: 'Latencija',
    notMeasured: 'Nije izmjerena',
    measured: 'Izmjereno {day}',
    notYetMeasuredOn: '{route}: još nije izmjereno',
    measureFor: 'Izmjeri latenciju: {route}',
    measure: 'Izmjeri latenciju',
    measureAgain: 'Ponovo izmjeri latenciju',
    sheet: 'Latencija mikrofona',
    latencyIntro: select({
      phone:
        'Tvom telefonu treba trenutak da pusti zvuk i još jedan da ga čuje. Zbog toga ton koji pjevaš kasni za melodijom. Ova provjera pušta nekoliko klikova kroz zvučnik, sluša ih i mjeri to\u00a0kašnjenje.',
      iPad: 'Tvom iPadu treba trenutak da pusti zvuk i još jedan da ga čuje. Zbog toga ton koji pjevaš kasni za melodijom. Ova provjera pušta nekoliko klikova kroz zvučnik, sluša ih i mjeri to\u00a0kašnjenje.',
      tablet:
        'Tvom tabletu treba trenutak da pusti zvuk i još jedan da ga čuje. Zbog toga ton koji pjevaš kasni za melodijom. Ova provjera pušta nekoliko klikova kroz zvučnik, sluša ih i mjeri to\u00a0kašnjenje.',
    }),

    // ── The room ──
    roomNoise: 'Buka',
    autoCalibrate: 'Podesi osjetljivost',
    autoCalibrateLine:
      'Aplikacija jednu sekundu sluša zvukove oko tebe pa podešava postavku\u00a0„Buka”',
    run: 'Pokreni',

    // ── Refused ──
    refusedLead: 'Pristup mikrofonu je isključen.',
    // Both phones call their own settings so.
    refusedRest:
      'Mercury Pitch te ne čuje dok pristup ne dopustiš u\u00a0aplikaciji „Postavke”.',
    openSettings: 'Otvori postavke',
    notAvailable: 'Nije dostupan',
  } satisfies Translation<MicrophoneMessages>,
  { sameAsEnglish: ['mono', 'stereo'] },
)
