// ============================================================
// Settings, in Italian (it-IT): the list of rows, its groups and its foot
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SettingsMessages } from './settings.messages'

export const MESSAGES = registerCatalog(
  'i18n:settings.it',
  {
    // ── The device's group ──
    thisDevice: select({
      phone: 'Questo telefono',
      iPad: 'Questo iPad',
      tablet: 'Questo tablet',
    }),
    microphone: 'Microfono',
    microphoneOff: 'Disattivato',
    storage: 'Spazio',
    appearance: 'Aspetto',
    deleteAccount: 'Elimina account',

    // ── Rooms ──
    rooms: 'Stanze',
    hideControls: 'Nascondi i controlli mentre canti',
    sing: 'Canto',
    singLine: 'Le opzioni si aprono con l’ingranaggio della\u00a0stanza',
    karaoke: 'Karaoke',
    karaokeLine: 'Dimensioni del testo e prossima\u00a0canzone',

    // ── Privacy ──
    privacy: 'Privacy',
    usageCounts: 'Condividi conteggi\u00a0anonimi',
    // `Contiamo` says who counts: `Conta` alone would be an order.
    usageCountsLine:
      'Contiamo le aperture dell’app, i nuovi account, le sessioni e i passaggi che raggiungi, con un identificativo casuale. Mai il tuo nome né la tua\u00a0voce.',

    // ── About ──
    about: 'Informazioni',
    aboutApp: 'Informazioni sull’app',

    // The voice is what is heard: `Puoi sentirti solo tu` is also "you can
    // feel lonely".
    privacyLine: 'Solo tu puoi sentire la tua\u00a0voce.',

    cancel: 'Annulla',
  } satisfies Translation<SettingsMessages>,
  { sameAsEnglish: ['karaoke', 'privacy'] },
)
