// ============================================================
// Pub Quiz flavor characters — 12 mood x taste personas + Tactical Mode abilities
// ============================================================

import type { GamesLocale } from '../../src/i18n'
import type { QuizAbilityKind, QuizFlavor, QuizFlavorId } from './types'

export const QUIZ_FLAVORS: readonly QuizFlavor[] = [
  {
    id: 'ljuti-feferon',
    name: 'Ljuti Feferon',
    enName: 'Spicy Pepper',
    tagline: 'Kratki živci, brzi prsti',
    enTagline: 'Short fuse, fastest thumb in the room',
    accent: '#ff7a1f',
    image: '/games/build/art/quiz/ljuti-feferon.webp',
    ability: {
      kind: 'passive',
      hrBadge: 'Pasivno · Brzina x2',
      enBadge: 'Passive · 2x Speed',
      hrRule: 'Bonus za brzinu je dupli, ali brže izgori.',
      enRule: 'Double speed bonus, burns faster.',
    },
  },
  {
    id: 'kiseli-krastavac',
    name: 'Kiseli Krastavac',
    enName: 'Sour Pickle',
    tagline: 'Zna odgovor, ali mu je svejedno',
    enTagline: 'Knows the answer, refuses to look impressed',
    accent: '#9d86ff',
    image: '/games/build/art/quiz/kiseli-krastavac.webp',
    ability: {
      kind: 'passive',
      hrBadge: 'Pasivno · Čvrst niz',
      enBadge: 'Passive · Safe Streak',
      hrRule: 'Niz ti nikad ne puca.',
      enRule: 'A miss never breaks your streak.',
    },
  },
  {
    id: 'slatki-muljator',
    name: 'Slatki Muljator',
    enName: 'Sweet Cheater',
    tagline: 'Gleda u tuđi ekran bez srama',
    enTagline: 'Peeks at your phone with zero shame',
    accent: '#ff6bb0',
    image: '/games/build/art/quiz/slatki-muljator.webp',
    ability: {
      kind: 'moc',
      hrBadge: 'Moć · Prepisivanje',
      enBadge: 'Power · Blind Copy',
      hrRule: 'Prepiši odgovor suparnika po izboru.',
      enRule: "Blindly copy a rival's answer.",
    },
  },
  {
    id: 'gorki-genijalac',
    name: 'Gorki Genijalac',
    enName: 'Bitter Espresso',
    tagline: 'Četvrta kava i nepodnošljiva točnost',
    enTagline: 'Fourth espresso and unbearable accuracy',
    accent: '#63f2dc',
    image: '/games/build/art/quiz/gorki-genijalac.webp',
    ability: {
      kind: 'passive',
      hrBadge: 'Pasivno · Niz +40',
      enBadge: 'Passive · +40 Streak',
      hrRule: 'Niz kreće od 2 i nosi +40. Nema pomoći.',
      enRule: 'Streak starts at 2 for +40. No hints.',
    },
  },
  {
    id: 'slani-kaos',
    name: 'Slani Kaos',
    enName: 'Salty Chaos',
    tagline: 'Stisne odgovor prije nego pročita pitanje',
    enTagline: 'Locks an answer before reading the prompt',
    accent: '#b8f04a',
    image: '/games/build/art/quiz/slani-kaos.webp',
    ability: {
      kind: 'moc',
      hrBadge: 'Moć · Kotač x0–x3',
      enBadge: 'Power · Wheel x0-x3',
      hrRule: 'Pogodiš li, kotač daje x0, x1, x2 ili x3.',
      enRule: 'If right, the wheel rolls x0, x1, x2, or x3.',
    },
  },
  {
    id: 'hladni-spricer',
    name: 'Hladni Špricer',
    enName: 'Cold Spritz',
    tagline: 'Nula stresa, čista sreća',
    enTagline: 'Zero stress, pure living-room luck',
    accent: '#3fd46a',
    image: '/games/build/art/quiz/hladni-spricer.webp',
    ability: {
      kind: 'passive',
      hrBadge: 'Pasivno · +20 utjeha',
      enBadge: 'Passive · +20 Safety',
      hrRule: 'Krivo? Svejedno +20.',
      enRule: 'Wrong answer? Still +20 pts.',
    },
  },
  {
    id: 'dimljeni-blefer',
    name: 'Dimljeni Blefer',
    enName: 'Smoky Bluffer',
    tagline: 'Nema pojma, ali glumi doktora znanosti',
    enTagline: 'Clueless, yet lectures like a professor',
    accent: '#e07a9a',
    image: '/games/build/art/quiz/dimljeni-blefer.webp',
    ability: {
      kind: 'moc',
      hrBadge: 'Moć · Blef "Znam!"',
      enBadge: 'Power · Bluff Call',
      hrRule: 'Tvrdiš da znaš. Fulaš, a vjeruju ti: +100.',
      enRule: 'Claim you know. Bluff works for +100, or trap callers.',
    },
  },
  {
    id: 'pjenusavi-hype',
    name: 'Pjenušavi Hype',
    enName: 'Fizzy Hype',
    tagline: 'Slavi i kad pogodi tek iz treće',
    enTagline: 'Celebrates every single right answer like a trophy',
    accent: '#ffd262',
    image: '/games/build/art/quiz/pjenusavi-hype.webp',
    ability: {
      kind: 'moc',
      hrBadge: 'Moć · Val +80',
      enBadge: 'Power · Crowd +80',
      hrRule: 'Pogodiš ti i bar pola suparnika: +80.',
      enRule: 'You and at least half your rivals hit: +80.',
    },
  },
  {
    id: 'papreni-osvetnik',
    name: 'Papreni Osvetnik',
    enName: 'Pepper Avenger',
    tagline: 'Čuva bodove samo za Krađu u zadnjoj rundi',
    enTagline: 'Hoards points purely for a final-round Steal',
    accent: '#ff5c66',
    image: '/games/build/art/quiz/papreni-osvetnik.webp',
    ability: {
      kind: 'passive',
      hrBadge: 'Pasivno · Krađa 0',
      enBadge: 'Passive · Free Steal',
      hrRule: 'Krađa ti je besplatna, čak i u finalu.',
      enRule: 'Steal is free, even in the final.',
    },
  },
  {
    id: 'kremasti-spavalica',
    name: 'Kremasti Spavalica',
    enName: 'Creamy Sleepyhead',
    tagline: 'Probudi se u zadnje tri sekunde i ubode točno',
    enTagline: 'Wakes up with 3 seconds left and nails it',
    accent: '#d4b4ff',
    image: '/games/build/art/quiz/kremasti-spavalica.webp',
    ability: {
      kind: 'moc',
      hrBadge: 'Moć · Alarm +80',
      enBadge: 'Power · Alarm +80',
      hrRule: 'Čekaj da svi zaključaju, pa odgovori u 5 s: +80.',
      enRule: 'Wait for everyone to lock, then beat the alarm: +80.',
    },
  },
  {
    id: 'trpki-skeptik',
    name: 'Trpki Skeptik',
    enName: 'Tart Skeptic',
    tagline: 'Uvjeren da je svako pitanje navlakuša',
    enTagline: 'Convinced every question is a trick',
    accent: '#d6f052',
    image: '/games/build/art/quiz/trpki-skeptik.webp',
    ability: {
      kind: 'moc',
      hrBadge: 'Moć · Kontra +150',
      enBadge: 'Power · Solo +150',
      hrRule: 'Pogodiš ti, a većina suparnika fula: +150.',
      enRule: 'You hit while most rivals miss: +150.',
    },
  },
  {
    id: 'vatreni-takticar',
    name: 'Vatreni Taktičar',
    enName: 'Fiery Tactician',
    tagline: 'Broji sekunde, nizove i tuđe bodove',
    enTagline: 'Tracks streaks, speed bonuses, and rival scores',
    accent: '#58a6ff',
    image: '/games/build/art/quiz/vatreni-takticar.webp',
    ability: {
      kind: 'passive',
      hrBadge: 'Pasivno · Kasni Duplo',
      enBadge: 'Passive · Late Duplo',
      hrRule: 'Duplo smiješ uključiti i kad vidiš pitanje.',
      enRule: 'You can toggle Duplo after seeing the question.',
    },
  },
]

export function flavorCopy(
  flavor: QuizFlavor,
  locale: GamesLocale | undefined,
): {
  name: string
  tagline: string
  abilityBadge: string
  abilityRule: string
  abilityKind: QuizAbilityKind
} {
  return locale === 'en'
    ? {
        name: flavor.enName,
        tagline: flavor.enTagline,
        abilityBadge: flavor.ability.enBadge,
        abilityRule: flavor.ability.enRule,
        abilityKind: flavor.ability.kind,
      }
    : {
        name: flavor.name,
        tagline: flavor.tagline,
        abilityBadge: flavor.ability.hrBadge,
        abilityRule: flavor.ability.hrRule,
        abilityKind: flavor.ability.kind,
      }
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

export function isActiveMocFlavor(flavorId: QuizFlavorId): boolean {
  return FLAVOR_BY_ID[flavorId].ability.kind === 'moc'
}

export function isSocialMocFlavor(flavorId: QuizFlavorId): boolean {
  return isActiveMocFlavor(flavorId) && flavorId !== 'slani-kaos'
}
