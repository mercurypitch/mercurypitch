// ============================================================
// The More sheet, in German (de-DE): its groups, rows and lines
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { ordinal, plural, registerCatalog } from '@/lib/i18n/copy'
import type { MoreMessages } from './more.messages'

export const MESSAGES = registerCatalog(
  'i18n:more.de',
  {
    title: 'Mehr',

    // ── The three groups' headings ──
    rooms: 'Räume',
    together: 'Gemeinsam',
    you: 'Du',

    // ── The rows' names ──
    karaoke: 'Karaoke',
    piano: 'Klavier',
    guitar: 'Gitarre',
    leagues: 'Ligen',
    legend: 'Legend',
    account: 'Konto',
    settings: 'Einstellungen',
    new: 'Neu',

    // ── Karaoke's line ──
    karaokeOnTheirWay: plural({
      one: '{n} Song unterwegs',
      other: '{n} Songs unterwegs',
    }),
    karaokeNew: plural({
      one: '{n} neuer Song zum Singen',
      other: '{n} neue Songs zum Singen',
    }),
    karaokeReady: plural({
      one: '{n} Song bereit',
      other: '{n} Songs bereit',
    }),
    karaokeIdle: 'Sing mit, der Songtext läuft mit',

    // ── Piano's line ──
    pianoPaused: 'Pausiert: {song}',
    pianoIdle: 'Spiel zu fallenden Noten mit',

    // ── Guitar's line ──
    // A song "von dir" would be one the singer wrote.
    guitarSongs: plural({
      one: 'Deine Songs: {n}',
      other: 'Deine Songs: {n}',
    }),
    guitarIdle: 'Stimmgerät, Akkorde und Songs',

    // ── Account's line ──
    accountSignedIn: 'Angemeldet als {name}',

    // ── Leagues' line ──
    leaguesSignedOut: 'Melde dich an, um aufzusteigen',
    leaguesIdle: 'Jede Woche eine Sprosse höher',
    leaguesNoPoints: '{rung}, noch ohne Punkte',
    leaguesPlace: ordinal({ other: '{rung}, Platz {n} von {size}' }),

    // ── Legend's line ──
    legendIdle: 'Die Melodie, die alle singen',
    legendClosed: 'Legend ist gerade geschlossen',
    legendBest: 'Gesungen, Bestwert {best}\u00a0%',

    // ── Settings' line ──
    settingsMicOff: 'Das Mikrofon ist aus',
    settingsIdle: 'Mikrofon, Speicher, Erscheinungsbild',
  } satisfies Translation<MoreMessages>,
  { sameAsEnglish: ['karaoke', 'legend'] },
)
