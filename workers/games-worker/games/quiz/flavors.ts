// ============================================================
// Pub Quiz flavor characters — 6 mood x taste personas for party nights
// ============================================================

import type { QuizFlavor, QuizFlavorId } from './types'

export const QUIZ_FLAVORS: readonly QuizFlavor[] = [
  {
    id: 'ljuti-feferon',
    name: 'Ljuti Feferon',
    enName: 'Spicy Pepper',
    tagline: 'Kratki živci, brzi prsti',
    accent: '#ff7a1f',
    image: '/games/build/art/quiz/ljuti-feferon.webp',
  },
  {
    id: 'kiseli-krastavac',
    name: 'Kiseli Krastavac',
    enName: 'Sour Pickle',
    tagline: 'Zna odgovor, ali mu je svejedno',
    accent: '#9d86ff',
    image: '/games/build/art/quiz/kiseli-krastavac.webp',
  },
  {
    id: 'slatki-muljator',
    name: 'Slatki Muljator',
    enName: 'Sweet Cheater',
    tagline: 'Gleda u tuđi ekran bez srama',
    accent: '#ff6bb0',
    image: '/games/build/art/quiz/slatki-muljator.webp',
  },
  {
    id: 'gorki-genijalac',
    name: 'Gorki Genijalac',
    enName: 'Bitter Espresso',
    tagline: 'Četvrta kava i nepodnošljiva točnost',
    accent: '#63f2dc',
    image: '/games/build/art/quiz/gorki-genijalac.webp',
  },
  {
    id: 'slani-kaos',
    name: 'Slani Kaos',
    enName: 'Salty Chaos',
    tagline: 'Stisne odgovor prije nego pročita pitanje',
    accent: '#b8f04a',
    image: '/games/build/art/quiz/slani-kaos.webp',
  },
  {
    id: 'hladni-spricer',
    name: 'Hladni Špricer',
    enName: 'Cold Spritz',
    tagline: 'Nula stresa, čista sreća',
    accent: '#3fd46a',
    image: '/games/build/art/quiz/hladni-spricer.webp',
  },
]

export const ALL_FLAVOR_IDS: readonly QuizFlavorId[] = QUIZ_FLAVORS.map(
  (f) => f.id,
)

export const FLAVOR_BY_ID: Readonly<Record<QuizFlavorId, QuizFlavor>> =
  QUIZ_FLAVORS.reduce(
    (acc, flavor) => {
      acc[flavor.id] = flavor
      return acc
    },
    {} as Record<QuizFlavorId, QuizFlavor>,
  )

export function isQuizFlavorId(raw: unknown): raw is QuizFlavorId {
  return (
    typeof raw === 'string' &&
    ALL_FLAVOR_IDS.indexOf(raw as QuizFlavorId) !== -1
  )
}
