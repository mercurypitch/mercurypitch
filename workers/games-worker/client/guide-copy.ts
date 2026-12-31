// ============================================================
// Shared ? Quick Guide copy (HR & EN) for /games hub, TV stage, and phones
// ============================================================

import type { GuideOptions } from '../../party-shared/client/themes'
import type { GamesLocale } from '../src/i18n'

export const GAMES_GUIDE_OPTIONS: GuideOptions = {
  title: 'Kako se igra',
  closeLabel: 'Zatvori',
  ariaLabel: 'Vodič i postavke',
  rules: [
    'Otvori igru na TV-u, a ekipa skenira QR kod mobitelom.',
    'Prvi igrač je domaćin i bira pravila. Ulogu domaćina možeš prenijeti bilo kome u listi igrača.',
    'Dodirni ikonu na mobitelu ako zaboraviš što znači.',
  ],
  icons: [
    {
      icon: 'leadMic',
      title: '1. Glavni argument',
      desc: 'Otvara rundu u Bez Filtera i govori prvi.',
    },
    {
      icon: 'replicaBolt',
      title: '2. Replika',
      desc: 'Kratki protunapad odmah nakon protivnika.',
    },
    {
      icon: 'secretMask',
      title: 'Tajna persona',
      desc: 'Ulogu vidiš samo ti, publika pogađa na kraju.',
    },
    {
      icon: 'stealHeist',
      title: 'Duplo, Moći i Krađa',
      desc: 'U Taktičkom kvizu ulažeš Duplo ili Moć lika prije pitanja, a u finalu stavljaš tajni ulog.',
    },
    {
      icon: 'hintBulb',
      title: 'Hint + 50/50',
      desc: 'Otključava trag i briše dva kriva odgovora.',
    },
    {
      icon: 'hostCrown',
      title: 'Prenesi domaćina',
      desc: 'Jedan dodir prebacuje vođenje igre drugom igraču.',
    },
  ],
}

export const GAMES_GUIDE_OPTIONS_EN: GuideOptions = {
  title: 'How to play',
  closeLabel: 'Close',
  ariaLabel: 'Guide and settings',
  rules: [
    'Open the game on your TV and let everyone scan the QR code with their phone.',
    'The first player to join is the host and picks the rules. You can pass host to anyone in the player list.',
    'Tap any icon on your phone if you forget what it does.',
  ],
  icons: [
    {
      icon: 'leadMic',
      title: '1. Main argument',
      desc: 'Opens the round in No Filter Debate and speaks first.',
    },
    {
      icon: 'replicaBolt',
      title: '2. Rebuttal',
      desc: 'Quick counterattack right after your opponent.',
    },
    {
      icon: 'secretMask',
      title: 'Secret persona',
      desc: 'Only you see your role; the audience guesses at the end.',
    },
    {
      icon: 'stealHeist',
      title: 'Double, Powers & Steal',
      desc: 'In Tactical Quiz you commit Double or your character power before the prompt, plus a secret Final Wager.',
    },
    {
      icon: 'hintBulb',
      title: 'Hint + 50/50',
      desc: 'Unlocks a clue and removes two wrong answers.',
    },
    {
      icon: 'hostCrown',
      title: 'Pass host',
      desc: 'One tap hands game controls over to another player.',
    },
  ],
}

export function guideOptionsFor(
  locale: GamesLocale,
  extra?: Pick<
    GuideOptions,
    | 'headerHtml'
    | 'settingsHtml'
    | 'infoTabLabel'
    | 'settingsTabLabel'
    | 'onMount'
  >,
): GuideOptions {
  const base = locale === 'en' ? GAMES_GUIDE_OPTIONS_EN : GAMES_GUIDE_OPTIONS
  return extra === undefined ? base : { ...base, ...extra }
}
