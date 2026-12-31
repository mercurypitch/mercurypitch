// ============================================================
// The shell's chrome, in Croatian (hr-HR): the tab bar, the bars, a run
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// `je spremiš`: the take, `izvedba`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ShellMessages } from './shell.messages'

export const MESSAGES = registerCatalog(
  'i18n:shell.hr',
  {
    // ── The tab bar ──
    tabs: 'Kartice',
    rooms: 'Sobe',
    sing: 'Pjevanje',
    piano: 'Klavir',
    guitar: 'Gitara',
    earLab: 'Ear Lab',
    progress: 'Napredak',
    more: 'Više',

    // ── The bar at the top ──
    back: 'Natrag',
    roomChip: '{room}. Dodirni i odaberi sobu',
    practiceOptions: 'Opcije vježbanja',

    // ── The transport, while a run goes ──
    stop: 'Zaustavi',
    pause: 'Pauza',
    play: 'Pusti',
    countingIn: 'Uvodno brojanje, doba {beat}',
    lockControls: 'Zaključaj kontrole',
    tabsHidden: 'Kartice su skrivene dok vježbaš',

    // ── A run left in another room ──
    practice: 'Vježbanje',
    pillState: '· pauzirano',
    pillName: '{room} {state}. Soba čeka bez zvuka. Vrati se u nju',

    // ── The one question a run asks ──
    keepTitle: 'Spremiti ovu izvedbu?',
    keepWhere: select({
      phone: 'Ako je spremiš, ostaje na\u00a0ovom\u00a0telefonu.',
      iPad: 'Ako je spremiš, ostaje na\u00a0ovom\u00a0iPadu.',
      tablet: 'Ako je spremiš, ostaje na\u00a0ovom\u00a0tabletu.',
    }),
    discard: 'Odbaci',
    keep: 'Spremi',
  } satisfies Translation<ShellMessages>,
  { sameAsEnglish: ['earLab'] },
)
