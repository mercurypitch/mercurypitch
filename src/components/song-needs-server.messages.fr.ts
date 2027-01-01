// ============================================================
// A song our servers separate, because this device can't,
// in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SongNeedsServerMessages } from './song-needs-server.messages'

export const MESSAGES = registerCatalog('i18n:song-needs-server.fr', {
  why: select({
    phone:
      'Séparer une chanson demande plus de mémoire qu’un iPhone n’en donne à une page web.',
    iPad: 'Séparer une chanson demande plus de mémoire qu’un iPad n’en donne à une page web.',
    tablet:
      'Séparer une chanson demande plus de mémoire qu’un iPad n’en donne à une page web.',
  }),
  whyServers: select({
    phone:
      'Séparer une chanson demande plus de mémoire qu’un iPhone n’en donne à une page web. Notre serveur s’en charge.',
    iPad: 'Séparer une chanson demande plus de mémoire qu’un iPad n’en donne à une page web. Notre serveur s’en charge.',
    tablet:
      'Séparer une chanson demande plus de mémoire qu’un iPad n’en donne à une page web. Notre serveur s’en charge.',
  }),
  ours: plural({
    one: 'Notre serveur la sépare pour {n}\u00a0crédit.',
    many: 'Notre serveur la sépare pour {n} de\u00a0crédits.',
    other: 'Notre serveur la sépare pour {n}\u00a0crédits.',
  }),
  oursNoPrice: 'Notre serveur peut la séparer.',
  costs: 'Ce que coûte une chanson',
  signIn: 'Se connecter',
  getCredits: 'Obtenir des crédits',
  separate: 'Séparer la chanson',
  computer: 'Sur un ordinateur, cette page le fait gratuitement.',
  sendAddress: 'Envoyer l’adresse',
  addressCopied: 'Adresse copiée',
  example: 'Chanter une chanson d’exemple',
  pickAgain: 'Connexion réussie. Choisis ta chanson à nouveau.',
  remove: 'Retirer {name}',
} satisfies Translation<SongNeedsServerMessages>)
