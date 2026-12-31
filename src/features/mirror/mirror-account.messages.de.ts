// ============================================================
// An account to keep the voiceprints in, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { MirrorAccountMessages } from './mirror-account.messages'

export const MESSAGES = registerCatalog('i18n:mirror-account.de', {
  title: 'Behalte deine Stimmabdrücke',
  body: 'Mit einem kostenlosen Konto bleiben alle gespeichert, auch dieser, und du hast sie auf jedem Gerät, auf dem du dich\u00a0anmeldest.',
  create: 'Kostenloses Konto erstellen',
  opening: 'Wird geöffnet\u00a0…',
  noForm:
    'Das Formular für dein Konto konnte nicht geladen werden. Prüfe deine Verbindung und lade die Seite neu. Dein Stimmabdruck bleibt hier\u00a0gespeichert.',
  gift: 'Geschenk zum Start',
  until: 'bis zum {date}',
  canceled: 'Die Anmeldung mit Google wurde abgebrochen.',
} satisfies Translation<MirrorAccountMessages>)
