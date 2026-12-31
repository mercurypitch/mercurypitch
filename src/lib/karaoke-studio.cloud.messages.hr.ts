// ============================================================
// A song the app can finish again, in Croatian (hr-HR): Cloud's, on a song's
// card
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// Three nouns meet on this card: `izvornik` (m), which is the file the singer
// brought, `pjesma` and `kartica`. So the lines name each instead of a
// pronoun.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { KaraokeStudioCloudMessages } from './karaoke-studio.cloud.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-studio-cloud.hr', {
  interrupted: 'Prekinuta. Pokušaj ponovo.',

  looking: 'Traženje izvornika…',
  lookingText: 'Izvornik se čuva dok pjesma ne bude\u00a0spremna.',
  kept: 'Izvornik je sačuvan',
  keptText: 'Obradi pjesmu ponovo i trake za karaoke bit će\u00a0dovršene.',
  gone: 'Izvornika više nema',
  goneText: 'Izbriši ovu karticu ili ponovo uvezi\u00a0pjesmu.',
} satisfies Translation<KaraokeStudioCloudMessages>)
