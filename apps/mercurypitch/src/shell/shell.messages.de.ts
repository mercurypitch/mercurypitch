// ============================================================
// The shell's chrome, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ShellMessages } from './shell.messages'

export const MESSAGES = registerCatalog(
  'i18n:shell.de',
  {
    // ── The tab bar ──
    tabs: 'Tabs',
    rooms: 'Räume',
    sing: 'Singen',
    piano: 'Klavier',
    guitar: 'Gitarre',
    earLab: 'Ear Lab',
    progress: 'Fortschritt',
    more: 'Mehr',

    // ── The bar at the top ──
    back: 'Zurück',
    roomChip: '{room}. Tippe, um den Raum zu wählen',
    practiceOptions: 'Optionen zum Üben',

    // ── The transport, while a run goes ──
    stop: 'Stopp',
    pause: 'Pause',
    play: 'Abspielen',
    countingIn: 'Einzähler, Zählzeit {beat}',
    lockControls: 'Bedienung sperren',
    tabsHidden: 'Tabs ausgeblendet, während du übst',

    // ── A run left in another room ──
    practice: 'Üben',
    pillState: '· pausiert',
    pillName: '{room} {state}. Der Raum wartet ohne Ton. Zurück dorthin',

    // ── The one question a run asks ──
    keepTitle: 'Durchgang behalten?',
    keepWhere: select({
      phone: '„Behalten“ speichert ihn auf diesem Handy.',
      iPad: '„Behalten“ speichert ihn auf diesem iPad.',
      tablet: '„Behalten“ speichert ihn auf diesem Tablet.',
    }),
    discard: 'Verwerfen',
    keep: 'Behalten',
  } satisfies Translation<ShellMessages>,
  { sameAsEnglish: ['tabs', 'earLab', 'pause'] },
)
