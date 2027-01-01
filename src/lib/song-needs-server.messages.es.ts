// ============================================================
// A song our servers separate, because this device can't,
// in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SongNeedsServerMessages } from './song-needs-server.messages'

export const MESSAGES = registerCatalog('i18n:song-needs-server.es', {
  why: select({
    phone:
      'Quitarle la voz a una canción necesita más memoria de la que un iPhone le da a una página web.',
    iPad: 'Quitarle la voz a una canción necesita más memoria de la que un iPad le da a una página web.',
    tablet:
      'Quitarle la voz a una canción necesita más memoria de la que un iPad le da a una página web.',
  }),
  whyServers: select({
    phone:
      'Quitarle la voz a una canción necesita más memoria de la que un iPhone le da a una página web, así que lo hace nuestro servidor.',
    iPad: 'Quitarle la voz a una canción necesita más memoria de la que un iPad le da a una página web, así que lo hace nuestro servidor.',
    tablet:
      'Quitarle la voz a una canción necesita más memoria de la que un iPad le da a una página web, así que lo hace nuestro servidor.',
  }),
  ours: plural({
    one: 'Nuestro servidor lo hace por {n}\u00a0crédito.',
    many: 'Nuestro servidor lo hace por {n} de\u00a0créditos.',
    other: 'Nuestro servidor lo hace por {n}\u00a0créditos.',
  }),
  oursFrom: plural({
    one: 'Nuestro servidor lo hace desde {n}\u00a0crédito.',
    many: 'Nuestro servidor lo hace desde {n} de\u00a0créditos.',
    other: 'Nuestro servidor lo hace desde {n}\u00a0créditos.',
  }),
  oursNoPrice: 'Nuestro servidor puede hacerlo.',
  costs: 'Cuánto cuesta una canción',
  signIn: 'Iniciar sesión',
  getCredits: 'Conseguir créditos',
  separate: 'Separarla',
  computer: 'En un ordenador, esta página lo hace gratis.',
  sendLink: 'Enviar el enlace',
  linkCopied: 'Enlace copiado',
  orSing: 'O canta ahora mismo.',
  example: 'Cantar una canción de ejemplo',
  pickAgain: 'Has iniciado sesión. Vuelve a elegir tu canción.',
  creditsFirst:
    'Has iniciado sesión. Consigue créditos y vuelve a elegir tu canción.',
  notYet: 'Aún sin separar',
  remove: 'Quitar {name}',
} satisfies Translation<SongNeedsServerMessages>)
