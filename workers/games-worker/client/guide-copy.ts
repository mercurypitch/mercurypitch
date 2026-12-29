// ============================================================
// Shared ? Quick Guide copy for /games hub, TV stage, and phones
// ============================================================

import type { GuideOptions } from '../../party-shared/client/themes'

export const GAMES_GUIDE_OPTIONS: GuideOptions = {
  title: 'Kako se igra',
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
      title: 'Krađa bodova',
      desc: 'Ulog 30 bod. Ako pogodiš a meta promaši, uzimaš 100.',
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
