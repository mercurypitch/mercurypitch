// ============================================================
// The famous singers' epithets, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A nickname is the one France uses, else the English one, and no two on the
// map are the same.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LegendEpithetsMessages } from './legend-epithets.messages'

export const MESSAGES = registerCatalog('i18n:legend-epithets.fr', {
  epithet: select({
    // Nicknames.
    'elvis-presley': 'Le King',
    'frank-sinatra': 'Ol’ Blue Eyes',
    'johnny-cash': 'L’homme en noir',
    'barry-white': 'Le morse de l’amour',
    cher: 'La déesse de la pop',
    'whitney-houston': 'The Voice',
    'bruce-dickinson': 'The Air-Raid Siren',
    'david-bowie': 'Le caméléon du rock',
    'michael-jackson': 'Le roi de la pop',
    prince: 'Le Kid de Minneapolis',
    'aretha-franklin': 'La reine de la soul',
    'louis-armstrong': 'Satchmo',
    'nina-simone': 'La grande prêtresse de la soul',
    'edith-piaf': 'La Môme',
    'umm-kulthum': 'L’Astre de l’Orient',
    'nusrat-fateh-ali-khan': 'Le roi du qawwali',
    'miriam-makeba': 'Mama Africa',
    'billie-holiday': 'Lady Day',
    'dolly-parton': 'La reine de la country',
    'patti-smith': 'La marraine du punk',

    // A few words about the voice, or the singer.
    'freddie-mercury': 'Le champion du pied de micro',
    'amy-winehouse': 'Le haut chignon et le blues',
    adele: 'Une voix comme un roulement de tonnerre',
    'kurt-cobain': 'La voix d’une génération',
    'mariah-carey': 'La reine de la voix de sifflet',
    'luciano-pavarotti': 'Le ténor des ténors',
    'ariana-grande': 'La queue-de-cheval et la voix de sifflet',
    'paul-robeson': 'La voix qui portait la liberté',
    'pj-harvey': 'La voix rock aux mille visages',
    'lady-gaga': 'La voix pop aux mille visages',

    // The title of her song.
    'celine-dion': 'My Heart Will Go On',
  }),
  none: 'Une voix sous le même ciel que toi',

  portrait: 'Portrait en forme de constellation\u00a0: {name}',
} satisfies Translation<LegendEpithetsMessages>)
