// ============================================================
// Game catalog registry — cards shown on /games TV and browser hub
// ============================================================

import type { GamesLocale } from '../src/i18n'

export type PlayableGameId = 'debate' | 'quiz'
export type HubCardId = PlayableGameId | 'karaoke'

export interface HubGameCard {
  id: HubCardId
  title: string
  enTitle: string
  badge: string
  enBadge: string
  playersLabel: string
  enPlayersLabel: string
  durationLabel: string
  enDurationLabel: string
  image: string
  href: string
  status: 'live' | 'preview' | 'external'
}

export const HUB_GAMES: readonly HubGameCard[] = [
  {
    id: 'debate',
    title: 'Bez Filtera',
    enTitle: 'No Filter Debate',
    badge: 'Debata s personama',
    enBadge: 'Persona debate',
    playersLabel: '3–16 igrača',
    enPlayersLabel: '3–16 players',
    durationLabel: '15–30 min',
    enDurationLabel: '15–30 min',
    image: '/games/art/cards/debate.webp',
    href: '/games/tv?game=debate',
    status: 'live',
  },
  {
    id: 'quiz',
    title: 'Kviz na Eks',
    enTitle: 'Party Pub Quiz',
    badge: 'Pub kviz · 12 likova',
    enBadge: 'Pub quiz · 12 avatars',
    playersLabel: '1–20 igrača',
    enPlayersLabel: '1–20 players',
    durationLabel: '15–25 min',
    enDurationLabel: '15–25 min',
    image: '/games/art/cards/quiz.webp',
    href: '/games/tv?game=quiz',
    status: 'live',
  },
  {
    id: 'karaoke',
    title: 'Karaoke Party',
    enTitle: 'Karaoke Party',
    badge: 'TV + mobiteli',
    enBadge: 'TV + phones',
    playersLabel: '1–30 igrača',
    enPlayersLabel: '1–30 players',
    durationLabel: 'Cijela večer',
    enDurationLabel: 'All night',
    image: '/games/art/cards/karaoke.webp',
    href: '/tv',
    status: 'external',
  },
]

export function localizedHubCard(
  card: HubGameCard,
  locale: GamesLocale,
): { title: string; meta: string } {
  if (locale === 'en') {
    return {
      title: card.enTitle,
      meta: `${card.enBadge} · ${card.enPlayersLabel} · ${card.enDurationLabel}`,
    }
  }
  return {
    title: card.title,
    meta: `${card.badge} · ${card.playersLabel} · ${card.durationLabel}`,
  }
}
