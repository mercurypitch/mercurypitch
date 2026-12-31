// ============================================================
// The famous singers' epithets, the messages: the line under each name
// ============================================================
//
// TRANSLATOR NOTE. Voice Mirror tells a singer which famous singer's voice
// lies nearest to theirs, and draws that singer's portrait with one line
// under the name. The line shows as the portrait is revealed, on the card a
// singer shares, and in Voice Constellation, the map of all 31. It is short,
// warm and never a joke at the singer's expense.
//
// Each line stands under the singer's name, which is the case it has here
// ("elvis-presley"), and the names themselves are never translated.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  epithet: select({
    // A famous singer's nickname. Use the one your language already has; keep
    // it in English where it has none.
    'elvis-presley': 'The King of Rock and Roll',
    'frank-sinatra': 'Ol’ Blue Eyes',
    'johnny-cash': 'The Man in Black',
    'barry-white': 'The Walrus of Love',
    cher: 'The Goddess of Pop',
    'whitney-houston': 'The Voice',
    'bruce-dickinson': 'The air-raid siren',
    'david-bowie': 'The Starman',
    'michael-jackson': 'The King of Pop',
    prince: 'His Purple Majesty',
    'aretha-franklin': 'The Queen of Soul',
    'louis-armstrong': 'Satchmo',
    'nina-simone': 'The High Priestess of Soul',
    'edith-piaf': 'The Little Sparrow',
    'umm-kulthum': 'The Star of the East',
    'nusrat-fateh-ali-khan': 'The King of Qawwali',
    'miriam-makeba': 'Mama Africa',
    'billie-holiday': 'Lady Day',
    'dolly-parton': 'The Queen of Country',
    'patti-smith': 'The Punk Poet Laureate',

    // Not a nickname but a few words about the voice, or the singer. Say them
    // in your language, or use a nickname the singer has there.
    'freddie-mercury': 'Champion of the mic stand',
    'amy-winehouse': 'The beehive & the blues',
    adele: 'Voice like rolling thunder',
    'kurt-cobain': 'The voice of a generation',
    'mariah-carey': 'Queen of the whistle note',
    'luciano-pavarotti': 'The tenor of tenors',
    'ariana-grande': 'The ponytail and the whistle register',
    'paul-robeson': 'The voice that carried freedom',
    'pj-harvey': 'The shape-shifting rock voice',
    'lady-gaga': 'The shape-shifting pop voice',

    // The title of her song: write it as your language knows the song.
    'celine-dion': 'My heart will go on',
  }),
  // For a singer with no line of their own. Nobody on the map is without one
  // today.
  none: 'A voice you share the sky with',

  // The portrait by its name to a screen reader: a famous singer drawn in
  // the lines of a constellation.
  portrait: 'Constellation portrait of {name}',
} as const

export type LegendEpithetsMessages = typeof EN

/**
 * The longest epithet the card a singer shares has room for. It is drawn
 * there on one line that nothing wraps (card-renderer.ts), italic 500 at
 * 33 px on a card of 1080 px: 960 px, with 60 left at each side, over the
 * 16.47 px a character takes in the wider of an English and a Spanish
 * sample. On a screen the line wraps.
 */
const BUDGETS = { epithet: 58, none: 58 } as const

export const LEGEND_EPITHETS = /* @__PURE__ */ defineCopy(
  'i18n:legend-epithets',
  EN,
  {
    es: () => import('./legend-epithets.messages.es'),
    de: () => import('./legend-epithets.messages.de'),
    fr: () => import('./legend-epithets.messages.fr'),
    it: () => import('./legend-epithets.messages.it'),
    hr: () => import('./legend-epithets.messages.hr'),
  },
  { budgets: BUDGETS },
)
