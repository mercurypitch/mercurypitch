// ============================================================
// The famous singers' epithets, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// A nickname is the one Croatia knows, or else the English one, and no two
// singers have the same.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LegendEpithetsMessages } from './legend-epithets.messages'

export const MESSAGES = registerCatalog('i18n:legend-epithets.hr', {
  epithet: select({
    // Nicknames.
    'elvis-presley': 'Kralj rock’n’rolla',
    'frank-sinatra': 'Ol’ Blue Eyes',
    'johnny-cash': 'Čovjek u\u00a0crnom',
    'barry-white': 'The Walrus of Love',
    cher: 'Božica popa',
    'whitney-houston': 'The Voice',
    // The siren of an air raid is no nickname in Croatia, where people have
    // heard one.
    'bruce-dickinson': 'The Air-Raid Siren',
    'david-bowie': 'Kameleon rocka',
    'michael-jackson': 'Kralj popa',
    prince: 'His Purple Majesty',
    'aretha-franklin': 'Kraljica soula',
    'louis-armstrong': 'Satchmo',
    'nina-simone': 'Visoka svećenica soula',
    'edith-piaf': 'Mali pariški vrabac',
    'umm-kulthum': 'Zvijezda Istoka',
    'nusrat-fateh-ali-khan': 'Kralj qawwalija',
    'miriam-makeba': 'Mama Afrika',
    'billie-holiday': 'Lady Day',
    'dolly-parton': 'Kraljica countryja',
    // "The godmother of punk", as Croatia calls her.
    'patti-smith': 'Kuma punka',

    // A few words about the voice, or the singer.
    // "The mic stand for a scepter".
    'freddie-mercury': 'Stalak za mikrofon kao žezlo',
    'amy-winehouse': 'Visoka punđa i\u00a0blues',
    adele: 'Glas poput grmljavine',
    'kurt-cobain': 'Glas jedne generacije',
    'mariah-carey': 'Kraljica registra zvižduka',
    'luciano-pavarotti': 'Tenor nad tenorima',
    'ariana-grande': 'Konjski rep i\u00a0registar zvižduka',
    'paul-robeson': 'Glas koji je nosio slobodu',
    'pj-harvey': 'Rock glas s\u00a0tisuću lica',
    'lady-gaga': 'Pop glas s\u00a0tisuću lica',

    // The title of her song.
    'celine-dion': 'My Heart Will Go On',
  }),
  none: 'Glas pod istim nebom',

  portrait: 'Portret u\u00a0obliku zviježđa: {name}',
} satisfies Translation<LegendEpithetsMessages>)
