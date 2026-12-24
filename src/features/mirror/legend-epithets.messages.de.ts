// ============================================================
// The famous singers' epithets, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// Each singer has the nickname Germany uses, and most of those are English
// ones: Elvis Presley is the `King of Rock ’n’ Roll` there and Prince `His
// Royal Badness`. Édith Piaf's, Nina Simone's and two more are German. An
// English one goes without `The` where Germans leave it out.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LegendEpithetsMessages } from './legend-epithets.messages'

export const MESSAGES = registerCatalog('i18n:legend-epithets.de', {
  epithet: select({
    // Nicknames.
    'elvis-presley': 'King of Rock ’n’ Roll',
    'frank-sinatra': 'Ol’ Blue Eyes',
    'johnny-cash': 'The Man in Black',
    'barry-white': 'The Walrus of Love',
    cher: 'Goddess of Pop',
    'whitney-houston': 'The Voice',
    'bruce-dickinson': 'The Air-Raid Siren',
    'david-bowie': 'Thin White Duke',
    'michael-jackson': 'King of Pop',
    prince: 'His Royal Badness',
    'aretha-franklin': 'Queen of Soul',
    'louis-armstrong': 'Satchmo',
    'nina-simone': 'Die Hohepriesterin des Soul',
    'edith-piaf': 'Der Spatz von Paris',
    'umm-kulthum': 'Der Stern des Orients',
    'nusrat-fateh-ali-khan': 'Der König des Qawwali',
    'miriam-makeba': 'Mama Africa',
    'billie-holiday': 'Lady Day',
    'dolly-parton': 'Queen of Country',
    'patti-smith': 'Godmother of Punk',

    // A few words about the voice, or the singer.
    'freddie-mercury': 'Der Champion am Mikrofonständer',
    'amy-winehouse': 'Die Bienenkorbfrisur und der Blues',
    adele: 'Eine Stimme wie rollender Donner',
    'kurt-cobain': 'Die Stimme einer Generation',
    'mariah-carey': 'Die Königin des Pfeifregisters',
    'luciano-pavarotti': 'Der Tenor der Tenöre',
    'ariana-grande': 'Der Pferdeschwanz und das Pfeifregister',
    'paul-robeson': 'Eine Stimme für die Freiheit',
    'pj-harvey': 'Die wandelbare Stimme des Rock',
    'lady-gaga': 'Die wandelbare Stimme des Pop',

    // The title of her song.
    'celine-dion': 'My Heart Will Go On',
  }),
  none: 'Eine Stimme unter demselben Himmel',

  portrait: 'Porträt von {name} als Sternbild',
} satisfies Translation<LegendEpithetsMessages>)
