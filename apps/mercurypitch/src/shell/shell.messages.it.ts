// ============================================================
// The shell's chrome, in Italian (it-IT): the tab bar, the bars, a run
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// `la conservi`: the take, `l’esecuzione`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ShellMessages } from './shell.messages'

export const MESSAGES = registerCatalog(
  'i18n:shell.it',
  {
    // ── The tab bar ──
    tabs: 'Schede',
    rooms: 'Stanze',
    sing: 'Canto',
    piano: 'Piano',
    guitar: 'Chitarra',
    earLab: 'Ear Lab',
    progress: 'Progressi',
    more: 'Altro',

    // ── The bar at the top ──
    back: 'Indietro',
    roomChip: '{room}. Tocca per scegliere la stanza',
    practiceOptions: 'Opzioni di allenamento',

    // ── The transport, while a run goes ──
    stop: 'Interrompi',
    pause: 'Pausa',
    play: 'Riproduci',
    countingIn: 'Conteggio, battito {beat}',
    lockControls: 'Blocca i controlli',
    tabsHidden: 'Schede nascoste durante la sessione',

    // ── A run left in another room ──
    practice: 'Allenamento',
    pillState: '· in pausa',
    pillName:
      '{room} {state}. La sessione aspetta in silenzio. Torna alla stanza',

    // ── The one question a run asks ──
    keepTitle: 'Conservare questa\u00a0esecuzione?',
    keepWhere: select({
      phone: 'Se la conservi, resta su\u00a0questo\u00a0telefono.',
      iPad: 'Se la conservi, resta su\u00a0questo\u00a0iPad.',
      tablet: 'Se la conservi, resta su\u00a0questo\u00a0tablet.',
    }),
    discard: 'Scarta',
    keep: 'Conserva',
  } satisfies Translation<ShellMessages>,
  { sameAsEnglish: ['piano', 'earLab'] },
)
