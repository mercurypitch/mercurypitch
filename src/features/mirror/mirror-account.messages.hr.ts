// ============================================================
// An account to keep the voiceprints in, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md,
// sections 4.4 and 4.9). To keep is `spremiti`, on a button and in a title, and
// the launch gift has the name that the app gives it.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { MirrorAccountMessages } from './mirror-account.messages'

export const MESSAGES = registerCatalog('i18n:mirror-account.hr', {
  title: 'Spremi svoje otiske\u00a0glasa',
  body: 'Besplatan račun čuva svaki tvoj otisak glasa, pa i\u00a0ovaj, na svakom uređaju na kojem se\u00a0prijaviš.',
  create: 'Izradi besplatan\u00a0račun',
  opening: 'Otvaranje…',
  noForm:
    'Obrazac za izradu računa nije se učitao. Provjeri vezu i\u00a0ponovo učitaj stranicu. Tvoj otisak glasa ostaje spremljen\u00a0ovdje.',
  gift: 'Poklon dobrodošlice',
  until: 'do\u00a0{date}',
  canceled: 'Prijava s\u00a0Googleom je\u00a0otkazana.',
} satisfies Translation<MirrorAccountMessages>)
