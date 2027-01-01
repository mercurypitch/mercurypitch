// ============================================================
// Settings, in German (de-DE): the list itself, its groups and rows
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SettingsMessages } from './settings.messages'

export const MESSAGES = registerCatalog(
  'i18n:settings.de',
  {
    // ── The device's group ──
    thisDevice: select({
      phone: 'Dieses Handy',
      iPad: 'Dieses iPad',
      tablet: 'Dieses Tablet',
    }),
    microphone: 'Mikrofon',
    microphoneOff: 'Aus',
    storage: 'Speicher',
    appearance: 'Erschei\u00adnungs\u00adbild',
    deleteAccount: 'Konto löschen',

    // ── Rooms ──
    rooms: 'Räume',
    hideControls: 'Bedienung beim Singen ausblenden',
    sing: 'Singen',
    singLine: 'Die Optionen stehen im Raum hinter dem Zahnrad',
    karaoke: 'Karaoke',
    karaokeLine: 'Textgröße und der nächste Song',

    // ── Privacy ──
    privacy: 'Datenschutz',
    usageCounts: 'Anonyme Nutzungszahlen teilen',
    usageCountsLine:
      'Gezählt werden App-Starts, neue Konten, Übungssitzungen und die Schritte, die du erreichst, unter einer zufälligen Kennung. Dein Name und deine Stimme sind nie dabei.',

    // ── About ──
    about: 'Über die App',
    aboutApp: 'Über Mercury Pitch',

    privacyLine: 'Nur du kannst dich hören.',
    cancel: 'Abbrechen',
  } satisfies Translation<SettingsMessages>,
  { sameAsEnglish: ['karaoke'] },
)
