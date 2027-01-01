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
      'Separar una canción necesita más memoria de la que un iPhone le da a una página web.',
    iPad: 'Separar una canción necesita más memoria de la que un iPad le da a una página web.',
    tablet:
      'Separar una canción necesita más memoria de la que un iPad le da a una página web.',
  }),
  whyServers: select({
    phone:
      'Separar una canción necesita más memoria de la que un iPhone le da a una página web, así que lo hace nuestro servidor.',
    iPad: 'Separar una canción necesita más memoria de la que un iPad le da a una página web, así que lo hace nuestro servidor.',
    tablet:
      'Separar una canción necesita más memoria de la que un iPad le da a una página web, así que lo hace nuestro servidor.',
  }),
  ours: plural({
    one: 'Nuestro servidor la separa por {n}\u00a0crédito.',
    many: 'Nuestro servidor la separa por {n} de\u00a0créditos.',
    other: 'Nuestro servidor la separa por {n}\u00a0créditos.',
  }),
  oursNoPrice: 'Nuestro servidor puede separarla.',
  costs: 'Cuánto cuesta una canción',
  signIn: 'Iniciar sesión',
  getCredits: 'Conseguir créditos',
  separate: 'Separarla',
  computer: 'En un ordenador, esta página lo hace gratis.',
  sendAddress: 'Enviar la dirección',
  addressCopied: 'Dirección copiada',
  example: 'Cantar una canción de ejemplo',
  pickAgain: 'Has iniciado sesión. Vuelve a elegir tu canción.',
  remove: 'Quitar {name}',
} satisfies Translation<SongNeedsServerMessages>)
