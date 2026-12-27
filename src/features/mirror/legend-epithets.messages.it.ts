// ============================================================
// The famous singers' epithets, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// A nickname is the one Italy uses, and else the English one. No two singers
// have the same.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LegendEpithetsMessages } from './legend-epithets.messages'

export const MESSAGES = registerCatalog('i18n:legend-epithets.it', {
  epithet: select({
    // Nicknames.
    'elvis-presley': 'Il re del rock and roll',
    // Italy calls him The Voice too, which is Whitney Houston's here.
    'frank-sinatra': 'Ol’ Blue Eyes',
    'johnny-cash': 'L’uomo in nero',
    'barry-white': 'Il tricheco dell’amore',
    cher: 'La dea del pop',
    'whitney-houston': 'The Voice',
    'bruce-dickinson': 'La sirena antiaerea',
    'david-bowie': 'Il Duca Bianco',
    'michael-jackson': 'Il re del pop',
    prince: 'Il folletto di Minneapolis',
    'aretha-franklin': 'La regina del soul',
    'louis-armstrong': 'Satchmo',
    'nina-simone': 'La sacerdotessa del soul',
    'edith-piaf': 'Il passerotto di Parigi',
    'umm-kulthum': 'La Stella d’Oriente',
    'nusrat-fateh-ali-khan': 'Il re del qawwali',
    'miriam-makeba': 'Mama Africa',
    'billie-holiday': 'Lady Day',
    'dolly-parton': 'La regina del country',
    'patti-smith': 'La poetessa del punk',
    'luciano-pavarotti': 'Big Luciano',

    // A few words about the voice, or the singer.
    'freddie-mercury': 'L’asta del microfono come scettro',
    'amy-winehouse': 'La chioma cotonata e il blues',
    adele: 'Una voce come un tuono',
    'kurt-cobain': 'La voce di una generazione',
    'mariah-carey': 'La regina del registro di fischio',
    'ariana-grande': 'La coda di cavallo e il registro di\u00a0fischio',
    'paul-robeson': 'La voce che cantò la libertà',
    'pj-harvey': 'La voce camaleontica del rock',
    'lady-gaga': 'La voce camaleontica del pop',

    // The title of her song.
    'celine-dion': 'My Heart Will Go On',
  }),
  none: 'Una voce sotto il tuo stesso cielo',

  portrait: 'Ritratto in forma di costellazione: {name}',
} satisfies Translation<LegendEpithetsMessages>)
