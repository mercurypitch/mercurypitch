// ============================================================
// The device's own screen, in German (de-DE): a readout to send us
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ThisPhoneMessages } from './this-phone.messages'

export const MESSAGES = registerCatalog(
  'i18n:this-phone.de',
  {
    // ── The rows ──
    model: 'Modell',
    system: 'System',
    app: 'App',
    graphics: 'Grafik',
    audio: 'Audio',
    audioSession: 'Audiositzung',
    microphone: 'Mikrofon',

    // ── The values the app writes ──
    notAvailable: 'Nicht verfügbar',
    graphicsHigh: 'Hoch',
    graphicsBalanced: 'Ausgewogen',
    graphicsLow: 'Niedrig',
    audioFirstSound: 'Ab dem ersten Ton',
    sessionAuto: 'Automatisch',
    sessionPlayback: 'Wiedergabe',
    sessionPlayAndRecord: 'Hören + Aufnehmen',
    // The app's sound under other apps' sound, which goes on.
    sessionAmbient: 'Begleitend',
    sessionTransient: 'Vorübergehend',
    sessionTransientSolo: 'Vorübergehend, allein',
    microphoneOff: 'Aus',
    microphoneAllowed: 'Erlaubt',
    microphoneNotAsked: 'Noch nicht gefragt',

    // ── Copy details ──
    copyDetails: 'Details kopieren',
    copied: 'Kopiert',
    pasteLine: 'Füg sie in eine Nachricht an uns ein, wenn etwas nicht klappt.',
  } satisfies Translation<ThisPhoneMessages>,
  { sameAsEnglish: ['system', 'app', 'audio'] },
)
