// ============================================================
// Game catalog registry — cards shown on /games TV and browser hub
// ============================================================

export type PlayableGameId = 'debate' | 'quiz'
export type HubCardId = PlayableGameId | 'karaoke'

export interface HubGameCard {
  id: HubCardId
  title: string
  enTitle: string
  badge: string
  playersLabel: string
  durationLabel: string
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
    playersLabel: '3–16 igrača',
    durationLabel: '15–30 min',
    image: '/games/art/cards/debate.webp',
    href: '/games/tv?game=debate',
    status: 'live',
  },
  {
    id: 'quiz',
    title: 'Kviz na Eks',
    enTitle: 'Party Pub Quiz',
    badge: 'Pub kviz · 12 likova',
    playersLabel: '1–20 igrača',
    durationLabel: '15–25 min',
    image: '/games/art/cards/quiz.webp',
    href: '/games/tv?game=quiz',
    status: 'live',
  },
  {
    id: 'karaoke',
    title: 'Karaoke Party',
    enTitle: 'Karaoke Party',
    badge: 'TV + mobiteli',
    playersLabel: '1–30 igrača',
    durationLabel: 'Cijela večer',
    image: '/games/art/cards/karaoke.webp',
    href: '/tv',
    status: 'external',
  },
]
