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
      'Retirer la voix d’une chanson demande plus de mémoire qu’un iPhone n’en donne à une page web.',
    iPad: 'Retirer la voix d’une chanson demande plus de mémoire qu’un iPad n’en donne à une page web.',
    tablet:
      'Retirer la voix d’une chanson demande plus de mémoire qu’un iPad n’en donne à une page web.',
  }),
  whyServers: select({
    phone:
      'Retirer la voix d’une chanson demande plus de mémoire qu’un iPhone n’en donne à une page web. Notre serveur s’en charge.',
    iPad: 'Retirer la voix d’une chanson demande plus de mémoire qu’un iPad n’en donne à une page web. Notre serveur s’en charge.',
    tablet:
      'Retirer la voix d’une chanson demande plus de mémoire qu’un iPad n’en donne à une page web. Notre serveur s’en charge.',
  }),
  ours: plural({
    one: 'Notre serveur le fait pour {n}\u00a0crédit.',
    many: 'Notre serveur le fait pour {n} de\u00a0crédits.',
    other: 'Notre serveur le fait pour {n}\u00a0crédits.',
  }),
  oursFrom: plural({
    one: 'Notre serveur le fait à partir de {n}\u00a0crédit.',
    many: 'Notre serveur le fait à partir de {n} de\u00a0crédits.',
    other: 'Notre serveur le fait à partir de {n}\u00a0crédits.',
  }),
  oursNoPrice: 'Notre serveur peut le faire.',
  costs: 'Ce que coûte une chanson',
  signIn: 'Se connecter',
  getCredits: 'Obtenir des crédits',
  separate: 'Séparer la chanson',
  computer: 'Sur un ordinateur, cette page le fait gratuitement.',
  sendLink: 'Envoyer le lien',
  linkCopied: 'Lien copié',
  orSing: 'Ou chante tout de suite.',
  example: 'Chanter une chanson d’exemple',
  pickAgain: 'Connexion réussie. Choisis ta chanson à nouveau.',
  creditsFirst:
    'Connexion réussie. Prends des crédits, puis choisis ta chanson à nouveau.',
  notYet: 'Pas encore séparée',
  remove: 'Retirer {name}',
} satisfies Translation<SongNeedsServerMessages>)
