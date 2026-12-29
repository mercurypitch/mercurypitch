// ============================================================
// Pub Quiz flavor characters — 12 mood x taste personas for party nights
// ============================================================

import type { GamesLocale } from '../../src/i18n'
import type { QuizFlavor, QuizFlavorId } from './types'

export const QUIZ_FLAVORS: readonly QuizFlavor[] = [
  {
    id: 'ljuti-feferon',
    name: 'Ljuti Feferon',
    enName: 'Spicy Pepper',
    tagline: 'Kratki živci, brzi prsti',
    enTagline: 'Short fuse, fastest thumb in the room',
    accent: '#ff7a1f',
    image: '/games/build/art/quiz/ljuti-feferon.webp',
  },
  {
    id: 'kiseli-krastavac',
    name: 'Kiseli Krastavac',
    enName: 'Sour Pickle',
    tagline: 'Zna odgovor, ali mu je svejedno',
    enTagline: 'Knows the answer, refuses to look impressed',
    accent: '#9d86ff',
    image: '/games/build/art/quiz/kiseli-krastavac.webp',
  },
  {
    id: 'slatki-muljator',
    name: 'Slatki Muljator',
    enName: 'Sweet Cheater',
    tagline: 'Gleda u tuđi ekran bez srama',
    enTagline: 'Peeks at your phone with zero shame',
    accent: '#ff6bb0',
    image: '/games/build/art/quiz/slatki-muljator.webp',
  },
  {
    id: 'gorki-genijalac',
    name: 'Gorki Genijalac',
    enName: 'Bitter Espresso',
    tagline: 'Četvrta kava i nepodnošljiva točnost',
    enTagline: 'Fourth espresso and unbearable accuracy',
    accent: '#63f2dc',
    image: '/games/build/art/quiz/gorki-genijalac.webp',
  },
  {
    id: 'slani-kaos',
    name: 'Slani Kaos',
    enName: 'Salty Chaos',
    tagline: 'Stisne odgovor prije nego pročita pitanje',
    enTagline: 'Locks an answer before reading the prompt',
    accent: '#b8f04a',
    image: '/games/build/art/quiz/slani-kaos.webp',
  },
  {
    id: 'hladni-spricer',
    name: 'Hladni Špricer',
    enName: 'Cold Spritz',
    tagline: 'Nula stresa, čista sreća',
    enTagline: 'Zero stress, pure living-room luck',
    accent: '#3fd46a',
    image: '/games/build/art/quiz/hladni-spricer.webp',
  },
  {
    id: 'dimljeni-blefer',
    name: 'Dimljeni Blefer',
    enName: 'Smoky Bluffer',
    tagline: 'Nema pojma, ali glumi doktora znanosti',
    enTagline: 'Clueless, yet lectures like a professor',
    accent: '#e07a9a',
    image: '/games/build/art/quiz/dimljeni-blefer.webp',
  },
  {
    id: 'pjenusavi-hype',
    name: 'Pjenušavi Hype',
    enName: 'Fizzy Hype',
    tagline: 'Slavi i kad pogodi tek iz treće',
    enTagline: 'Celebrates every single right answer like a trophy',
    accent: '#ffd262',
    image: '/games/build/art/quiz/pjenusavi-hype.webp',
  },
  {
    id: 'papreni-osvetnik',
    name: 'Papreni Osvetnik',
    enName: 'Pepper Avenger',
    tagline: 'Čuva bodove samo za Krađu u zadnjoj rundi',
    enTagline: 'Hoards points purely for a final-round Steal',
    accent: '#ff5c66',
    image: '/games/build/art/quiz/papreni-osvetnik.webp',
  },
  {
    id: 'kremasti-spavalica',
    name: 'Kremasti Spavalica',
    enName: 'Creamy Sleepyhead',
    tagline: 'Probudi se u zadnje tri sekunde i ubode točno',
    enTagline: 'Wakes up with 3 seconds left and nails it',
    accent: '#d4b4ff',
    image: '/games/build/art/quiz/kremasti-spavalica.webp',
  },
  {
    id: 'trpki-skeptik',
    name: 'Trpki Skeptik',
    enName: 'Tart Skeptic',
    tagline: 'Uvjeren da je svako pitanje navlakuša',
    enTagline: 'Convinced every question is a trick',
    accent: '#d6f052',
    image: '/games/build/art/quiz/trpki-skeptik.webp',
  },
  {
    id: 'vatreni-takticar',
    name: 'Vatreni Taktičar',
    enName: 'Fiery Tactician',
    tagline: 'Broji sekunde, nizove i tuđe bodove',
    enTagline: 'Tracks streaks, speed bonuses, and rival scores',
    accent: '#58a6ff',
    image: '/games/build/art/quiz/vatreni-takticar.webp',
  },
]

export function flavorCopy(
  flavor: QuizFlavor,
  locale: GamesLocale | undefined,
): { name: string; tagline: string } {
  return locale === 'en'
    ? { name: flavor.enName, tagline: flavor.enTagline }
    : { name: flavor.name, tagline: flavor.tagline }
}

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
