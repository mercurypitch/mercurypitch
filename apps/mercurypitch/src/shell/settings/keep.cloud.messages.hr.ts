// ============================================================
// What an account adds with Cloud, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// The gift's last day comes as "1. siječnja", which is right after "do".

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { KeepCloudMessages } from './keep.cloud.messages'

export const MESSAGES = registerCatalog('i18n:keep-cloud.hr', {
  freeSong: '1\u00a0besplatna karaoke pjesma svaki\u00a0mjesec',
  onAccount: 'Pretplata je na tvom računu. Prijavi se i koristi svoje pjesme.',
  onPhone: 'Pretplata je aktivna. Prijavi se i koristi svoje pjesme.',
  freeSongEmail: 'Besplatnu pjesmu dobivaš kad potvrdiš adresu e-\u2060pošte.',
  gift: 'Poklon dobrodošlice za nove račune: {songs}',
  giftUntil: 'Poklon dobrodošlice za nove račune: {songs}, do\u00a0{day}',
  giftSongs: plural({
    one: 'još\u00a0{n}\u00a0pjesma',
    few: 'još\u00a0{n}\u00a0pjesme',
    other: 'još\u00a0{n}\u00a0pjesama',
  }),
} satisfies Translation<KeepCloudMessages>)
