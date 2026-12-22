// ============================================================
// The famous singers' epithets, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The nickname each singer has in Spanish, where there is one: Sinatra is `La
// Voz` in Spain, so Whitney Houston keeps hers in English, and David Bowie is
// `El Duque Blanco`. Satchmo and Lady Day are names in every language, and a
// song keeps its title's English.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LegendEpithetsMessages } from './legend-epithets.messages'

export const MESSAGES = registerCatalog('i18n:legend-epithets.es', {
  epithet: select({
    // Nicknames.
    'elvis-presley': 'El rey del rock and roll',
    'frank-sinatra': 'La Voz',
    'johnny-cash': 'El hombre de negro',
    'barry-white': 'La morsa del amor',
    cher: 'La diosa del pop',
    'whitney-houston': 'The Voice',
    'bruce-dickinson': 'La sirena antiaérea',
    'david-bowie': 'El Duque Blanco',
    'michael-jackson': 'El rey del pop',
    prince: 'Su majestad púrpura',
    'aretha-franklin': 'La reina del soul',
    'louis-armstrong': 'Satchmo',
    'nina-simone': 'La suma sacerdotisa del soul',
    'edith-piaf': 'El gorrión de París',
    'umm-kulthum': 'La estrella de Oriente',
    'nusrat-fateh-ali-khan': 'El rey del qawwali',
    'miriam-makeba': 'Mamá África',
    'billie-holiday': 'Lady Day',
    'dolly-parton': 'La reina del country',
    'patti-smith': 'La madrina del punk',

    // A few words about the voice, or the singer.
    'freddie-mercury': 'El campeón del pie de micrófono',
    'amy-winehouse': 'El moño colmena y el blues',
    adele: 'Una voz como un trueno',
    'kurt-cobain': 'La voz de una generación',
    'mariah-carey': 'La reina del registro de silbido',
    'luciano-pavarotti': 'El tenor de los tenores',
    'ariana-grande': 'La coleta y el registro de silbido',
    'paul-robeson': 'La voz que cantó a la libertad',
    'pj-harvey': 'La voz camaleónica del rock',
    'lady-gaga': 'La voz camaleónica del pop',

    // The title of her song.
    'celine-dion': 'My Heart Will Go On',
  }),
  none: 'Una voz con la que compartes cielo',

  portrait: 'Retrato de {name} en forma de constelación',
} satisfies Translation<LegendEpithetsMessages>)
