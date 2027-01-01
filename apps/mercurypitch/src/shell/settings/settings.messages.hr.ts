// ============================================================
// Settings, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). A
// row that opens a screen has that screen's name, so `Brisanje računa` is a
// noun here and `Izbriši račun` the button on the screen.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SettingsMessages } from './settings.messages'

export const MESSAGES = registerCatalog(
  'i18n:settings.hr',
  {
    // ── The device's group ──
    thisDevice: select({
      phone: 'Ovaj telefon',
      iPad: 'Ovaj iPad',
      tablet: 'Ovaj tablet',
    }),
    microphone: 'Mikrofon',
    // It agrees with `mikrofon`.
    microphoneOff: 'Isključen',
    storage: 'Pohrana',
    appearance: 'Izgled',
    deleteAccount: 'Brisanje računa',

    // ── Rooms ──
    rooms: 'Sobe',
    hideControls: 'Sakrij kontrole dok pjevaš',
    sing: 'Pjevanje',
    singLine: 'Opcije otvara zupčanik u\u00a0sobi',
    karaoke: 'Karaoke',
    karaokeLine: 'Veličina teksta i sljedeća pjesma',

    // ── Privacy ──
    privacy: 'Privatnost',
    usageCounts: 'Dijeli anonimnu statistiku',
    // `Brojimo` says who counts: `Broji` alone would be an order.
    usageCountsLine:
      'Brojimo otvaranja aplikacije, nove račune, vježbanja i korake do kojih dođeš, uz nasumični identifikator. Nikad tvoje ime ni tvoj\u00a0glas.',

    // ── About ──
    about: 'Informacije',
    aboutApp: 'O aplikaciji',

    privacyLine: 'Tvoj glas čuješ samo\u00a0ti.',

    cancel: 'Odustani',
  } satisfies Translation<SettingsMessages>,
  { sameAsEnglish: ['karaoke'] },
)
