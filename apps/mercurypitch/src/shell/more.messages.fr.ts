// ============================================================
// The More sheet, in French (fr-FR): its groups, rows and lines
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { ordinal, plural, registerCatalog } from '@/lib/i18n/copy'
import type { MoreMessages } from './more.messages'

export const MESSAGES = registerCatalog(
  'i18n:more.fr',
  {
    title: 'Plus',

    // ── The three groups' headings ──
    rooms: 'Salles',
    together: 'Ensemble',
    you: 'Toi',

    // ── The rows' names ──
    karaoke: 'Karaoke',
    piano: 'Piano',
    guitar: 'Guitare',
    leagues: 'Ligues',
    legend: 'Legend',
    account: 'Compte',
    settings: 'Réglages',
    new: 'Nouveau',

    // ── Karaoke's line ──
    karaokeOnTheirWay: plural({
      one: '{n} chanson en préparation',
      many: '{n} de chansons en préparation',
      other: '{n} chansons en préparation',
    }),
    karaokeNew: plural({
      one: '{n} nouvelle chanson à chanter',
      many: '{n} de nouvelles chansons à chanter',
      other: '{n} nouvelles chansons à chanter',
    }),
    karaokeReady: plural({
      one: '{n} chanson prête',
      many: '{n} de chansons prêtes',
      other: '{n} chansons prêtes',
    }),
    karaokeIdle: 'Chante en suivant les paroles',

    // ── Piano's line ──
    pianoLine: 'Joue les notes qui tombent',

    // ── Guitar's line ──
    guitarLine: 'Tes tablatures, mesure\u00a0par\u00a0mesure',

    // ── Account's line ──
    accountSignedIn: 'Compte\u00a0: {name}',

    // ── Leagues' line ──
    leaguesSignedOut: 'Connecte-toi pour monter',
    leaguesIdle: 'Un échelon de plus chaque semaine',
    leaguesNoPoints: '{rung}, 0\u00a0point cette\u00a0semaine',
    leaguesPlace: ordinal({
      one: '{rung}, {n}re place sur {size}',
      other: '{rung}, {n}e place sur {size}',
    }),

    // ── Legend's line ──
    legendIdle: 'La mélodie que tout le monde chante',
    legendClosed: 'Aucune mélodie Legend en\u00a0cours',
    legendBest: 'Chantée, record\u00a0: {best}\u00a0%',

    // ── Settings' line ──
    settingsMicOff: 'Le micro est désactivé',
    settingsIdle: 'Micro, stockage, apparence',
  } satisfies Translation<MoreMessages>,
  { sameAsEnglish: ['karaoke', 'piano', 'legend'] },
)
