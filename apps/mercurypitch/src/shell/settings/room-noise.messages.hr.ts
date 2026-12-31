// ============================================================
// The Room noise screen, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). A
// `soba` is one of the app's rooms, so the singer's own is `mjesto`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { RoomNoiseMessages } from './room-noise.messages'

export const MESSAGES = registerCatalog('i18n:room-noise.hr', {
  caption: 'Koliko buke oko tebe aplikacija zanemaruje.',
  group: 'Pozadinska buka',
  quietLine: 'Za tiha mjesta: prolaze i najtiši\u00a0tonovi',
  homeLine: 'Za većinu mjesta',
  noisyLine:
    'Za bučna mjesta: aplikacija zanemaruje više buke, a s\u00a0njom i više tvog\u00a0glasa',
  setByHand: 'Ručno podešeno',
} satisfies Translation<RoomNoiseMessages>)
