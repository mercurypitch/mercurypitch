// ============================================================
// What the device says of itself, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// Each value agrees with its row: `kvaliteta`, `sesija`, `mikrofon`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ThisPhoneMessages } from './this-phone.messages'

export const MESSAGES = registerCatalog(
  'i18n:this-phone.hr',
  {
    // ── The rows ──
    model: 'Model',
    system: 'Sustav',
    app: 'Aplikacija',
    graphics: 'Kvaliteta grafike',
    audio: 'Zvuk',
    audioSession: 'Audio sesija',
    microphone: 'Mikrofon',

    // ── The values the app writes ──
    notAvailable: 'Nije dostupno',
    graphicsHigh: 'Visoka',
    graphicsBalanced: 'Uravnotežena',
    graphicsLow: 'Niska',
    audioFirstSound: 'Kreće s\u00a0prvim zvukom',
    sessionAuto: 'Automatska',
    sessionPlayback: 'Reprodukcija',
    sessionPlayAndRecord: 'Zvuk i mikrofon',
    sessionAmbient: 'Ambijentalna',
    sessionTransient: 'Privremena',
    sessionTransientSolo: 'Privremena, isključiva',
    microphoneOff: 'Isključen',
    microphoneAllowed: 'Dopušten',
    microphoneNotAsked: 'Još nije zatražen',

    // ── Copy details ──
    copyDetails: 'Kopiraj pojedinosti',
    copied: 'Kopirano',
    pasteLine: 'Zalijepi ih u poruku kad nam pišeš da nešto ne\u00a0radi.',
  } satisfies Translation<ThisPhoneMessages>,
  { sameAsEnglish: ['model'] },
)
