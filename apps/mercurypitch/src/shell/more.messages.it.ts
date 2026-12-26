// ============================================================
// The More sheet, in Italian (it-IT): its groups, its rows, their lines
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// On a phone 320 px wide a line takes a second row, and a no-break space
// keeps its last words together there.

import type { Translation } from '@/lib/i18n/copy'
import { ordinal, plural, registerCatalog } from '@/lib/i18n/copy'
import type { MoreMessages } from './more.messages'

export const MESSAGES = registerCatalog(
  'i18n:more.it',
  {
    title: 'Altro',

    // ── The three groups' headings ──
    rooms: 'Stanze',
    together: 'Insieme',
    you: 'Tu',

    // ── The rows' names ──
    karaoke: 'Karaoke',
    piano: 'Piano',
    guitar: 'Chitarra',
    leagues: 'Leghe',
    legend: 'Legend',
    account: 'Account',
    settings: 'Impostazioni',
    new: 'Novità',

    // ── Karaoke's line ──
    karaokeOnTheirWay: plural({
      one: '{n}\u00a0canzone in arrivo',
      many: '{n}\u00a0di canzoni in arrivo',
      other: '{n}\u00a0canzoni in arrivo',
    }),
    karaokeNew: plural({
      one: '{n}\u00a0nuova canzone da cantare',
      many: '{n}\u00a0di nuove canzoni da cantare',
      other: '{n}\u00a0nuove canzoni da cantare',
    }),
    karaokeReady: plural({
      one: '{n}\u00a0canzone pronta',
      many: '{n}\u00a0di canzoni pronte',
      other: '{n}\u00a0canzoni pronte',
    }),
    karaokeIdle: 'Canta seguendo il testo',

    // ── Piano's line ──
    pianoLine: 'Suona le note che scendono',

    // ── Guitar's line ──
    guitarLine: 'Le tue tablature, battuta\u00a0per\u00a0battuta',

    // ── Account's line ──
    accountSignedIn: 'Account: {name}',

    // ── Leagues' line ──
    leaguesSignedOut: 'Accedi per iniziare la scalata',
    leaguesIdle: 'Ogni settimana un\u00a0gradino\u00a0più\u00a0su',
    leaguesNoPoints: '{rung}, 0\u00a0punti questa\u00a0settimana',
    leaguesPlace: ordinal({
      many: '{rung}, {n}º\u00a0posto su\u00a0{size}',
      other: '{rung}, {n}º\u00a0posto su\u00a0{size}',
    }),

    // ── Legend's line ──
    legendIdle: 'La melodia che cantano tutti',
    legendClosed: 'Nessuna melodia Legend in\u00a0corso',
    legendBest: 'Cantata, record:\u00a0{best}%',

    // ── Settings' line ──
    settingsMicOff: 'Il microfono è disattivato',
    settingsIdle: 'Microfono, spazio, aspetto',
  } satisfies Translation<MoreMessages>,
  { sameAsEnglish: ['karaoke', 'piano', 'legend', 'account'] },
)
