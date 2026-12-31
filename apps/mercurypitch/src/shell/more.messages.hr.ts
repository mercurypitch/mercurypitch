// ============================================================
// The More sheet, in Croatian (hr-HR): its groups, its rows, their lines
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// On a phone 320 px wide a long line takes a second row, and a no-break
// space keeps its last words together there.

import type { Translation } from '@/lib/i18n/copy'
import { ordinal, plural, registerCatalog } from '@/lib/i18n/copy'
import type { MoreMessages } from './more.messages'

export const MESSAGES = registerCatalog(
  'i18n:more.hr',
  {
    title: 'Više',

    // ── The three groups' headings ──
    rooms: 'Sobe',
    together: 'Zajedno',
    you: 'Ti',

    // ── The rows' names ──
    karaoke: 'Karaoke',
    piano: 'Klavir',
    guitar: 'Gitara',
    leagues: 'Lige',
    legend: 'Legend',
    account: 'Račun',
    settings: 'Postavke',
    new: 'Novo',

    // ── Karaoke's line ──
    karaokeOnTheirWay: plural({
      one: '{n}\u00a0pjesma na putu',
      few: '{n}\u00a0pjesme na putu',
      other: '{n}\u00a0pjesama na putu',
    }),
    karaokeNew: plural({
      one: '{n}\u00a0nova pjesma za\u00a0pjevanje',
      few: '{n}\u00a0nove pjesme za\u00a0pjevanje',
      other: '{n}\u00a0novih pjesama za\u00a0pjevanje',
    }),
    karaokeReady: plural({
      one: '{n}\u00a0pjesma je spremna',
      few: '{n}\u00a0pjesme su spremne',
      other: '{n}\u00a0pjesama je spremno',
    }),
    karaokeIdle: 'Pjevaj uz tekst pjesme',

    // ── Piano's line ──
    pianoLine: 'Sviraj uz note koje padaju',

    // ── Guitar's line ──
    guitarLine: 'Tvoje tabulature, takt\u00a0po\u00a0takt',

    // ── Account's line ──
    accountSignedIn: 'Račun: {name}',

    // ── Leagues' line ──
    leaguesSignedOut: 'Prijavi se i kreni prema višoj\u00a0ligi',
    leaguesIdle: 'Svaki tjedan prema višoj ligi',
    // `Još bez bodova` would be 236.8 px beside "Sparkwing", of the 230.5
    // a 360 px phone has: this is 215.4.
    leaguesNoPoints: '{rung}, ovaj tjedan bez\u00a0bodova',
    leaguesPlace: ordinal({
      other: '{rung}, {n}.\u00a0mjesto od\u00a0{size}',
    }),

    // ── Legend's line ──
    legendIdle: 'Melodija koju svi pjevaju',
    legendClosed: 'Trenutačno nema melodije\u00a0Legend',
    legendBest: 'Otpjevano, rekord: {best}\u00a0%',

    // ── Settings' line ──
    settingsMicOff: 'Mikrofon je isključen',
    settingsIdle: 'Mikrofon, pohrana, izgled',
  } satisfies Translation<MoreMessages>,
  { sameAsEnglish: ['karaoke', 'legend'] },
)
