// ============================================================
// The TV, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). A
// sentence says `televizor`, a label `TV`. The TV's own name stands beside a
// colon, where it takes no ending.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { TvMessages } from './tv.messages'

export const MESSAGES = registerCatalog(
  'i18n:tv.hr',
  {
    // ── The sheet ──
    title: 'Prikaži na televizoru',
    notNow: 'Ne sada',
    recommended: 'Preporučeno',
    connected: select({
      phone:
        'TV povezan: {tv}. Soba i mikrofon ostaju na\u00a0tvom\u00a0telefonu.',
      iPad: 'TV povezan: {tv}. Soba i mikrofon ostaju na\u00a0tvom\u00a0iPadu.',
      tablet:
        'TV povezan: {tv}. Soba i mikrofon ostaju na\u00a0tvom\u00a0tabletu.',
    }),
    connectedUnnamed: select({
      phone:
        'Televizor je povezan. Soba i mikrofon ostaju na\u00a0tvom\u00a0telefonu.',
      iPad: 'Televizor je povezan. Soba i mikrofon ostaju na\u00a0tvom\u00a0iPadu.',
      tablet:
        'Televizor je povezan. Soba i mikrofon ostaju na\u00a0tvom\u00a0tabletu.',
    }),
    choices: 'Što televizor prikazuje',
    // The name of the TV follows, or `thisTv` where it gave none.
    remember: 'Zapamti za ovaj TV: {tv}',
    thisTv: 'bez imena',
    keepMirroring: select({
      phone: 'Nastavi zrcaliti moj\u00a0telefon',
      iPad: 'Nastavi zrcaliti moj\u00a0iPad',
      tablet: 'Nastavi zrcaliti moj\u00a0tablet',
    }),

    // ── The choices, in the sheet and in Settings ──
    stage: 'Pozornica',
    stageLine: 'Visina tvog tona i tekst',
    lyrics: 'Tekst',
    lyricsLine: 'Tekst preko cijelog zaslona',
    mirror: 'Zrcaljenje',
    mirrorLine: select({
      phone: 'Televizor prikazuje telefon',
      iPad: 'Televizor prikazuje iPad',
      tablet: 'Televizor prikazuje tablet',
    }),

    // ── Settings, Karaoke ──
    group: 'TV',
    noneYet: select({
      phone:
        'Kad ovaj telefon zrcališ na televizor, biraš što televizor prikazuje: pozornicu, tekst ili\u00a0telefon.',
      iPad: 'Kad ovaj iPad zrcališ na televizor, biraš što televizor prikazuje: pozornicu, tekst ili\u00a0iPad.',
      tablet:
        'Kad ovaj tablet zrcališ na televizor, biraš što televizor prikazuje: pozornicu, tekst ili\u00a0tablet.',
    }),
    unnamed: 'TV bez imena',
    forget: 'Ukloni',
    forgetTv: 'Ukloni: {tv}',
    showsTv: '{tv}: što prikazuje',
  } satisfies Translation<TvMessages>,
  { sameAsEnglish: ['group'] },
)
