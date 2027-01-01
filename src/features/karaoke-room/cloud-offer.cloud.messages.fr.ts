// ============================================================
// The Cloud offer, in French (fr-FR): what a singer reads before paying
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The subscription is `l’abonnement`, and it is what is active, renewed or
// canceled, never the singer, who has no gender: `Tu as Cloud`. The store
// without a name is `la boutique`, since a `store` in French is a blind.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { CloudOfferMessages } from './cloud-offer.cloud.messages'

export const MESSAGES = registerCatalog('i18n:cloud-offer.fr', {
  // ── The top of the sheet ──
  notNow: 'Pas maintenant',
  title: 'Chante tes chansons',
  roomTitle: 'Continue avec Merc',
  roomRuns: select({
    one: 'Tu as utilisé ta séance gratuite dans «\u00a0{room}\u00a0».',
    more: 'Tu as utilisé tes séances gratuites dans «\u00a0{room}\u00a0».',
  }),
  roomWarmUp: 'Tu as utilisé ton échauffement\u00a0gratuit.',
  // MONEY.
  roomOpens:
    'Toutes les salles de Merc, aussi souvent que tu veux, et tes propres chansons à\u00a0chanter.',

  // ── The three steps, numbered on screen ──
  // Each title and each line under it stands on one row of a phone 320 px wide
  // (252 px, in 600 at 16 px and in 400 at 13.5 px). So Subscribe and the
  // renewal terms stand there without a scroll.
  pickFromFiles: 'Choisis un fichier audio',
  pickFromDevice: select({
    phone: 'Choisis un fichier audio',
    iPad: 'Choisis un fichier audio',
    tablet: 'Choisis un fichier audio',
  }),
  pickDetail: 'MP3, M4A, WAV ou FLAC, 12\u00a0min\u00a0max.',
  split: 'Notre serveur sépare la\u00a0voix',
  splitDetail: 'Garde-la en guide discret, ou coupe-la',
  // Not `Chante-la`: under `la voix` that would be the voice.
  sing: select({
    phone: 'Chante sur ce téléphone',
    iPad: 'Chante sur cet iPad',
    tablet: 'Chante sur cette tablette',
  }),
  singDetail: 'La chanson est là, même hors\u00a0ligne',

  // ── The plan, and its price ──
  // MONEY. The store listing says it in the same sentence.
  staysFree:
    'La salle de chant, les exercices de l’Ear Lab et les chansons d’exemple sont gratuits sans\u00a0abonnement.',
  // MONEY. Under `20 chansons par mois`, which it takes its noun from.
  carryOver: plural({
    one: 'Celles non utilisées se reportent, jusqu’à\u00a0{n}',
    many: 'Celles non utilisées se reportent, jusqu’à\u00a0{n}',
    other: 'Celles non utilisées se reportent, jusqu’à\u00a0{n}',
  }),
  // MONEY.
  perMonth: 'par mois',
  askingPrice: 'Chargement du prix',
  retry: 'Réessayer',

  // ── The line over the Subscribe button ──
  waiting: select({
    store: 'En attente de la confirmation de la\u00a0boutique…',
    appStore: 'En attente de la confirmation de l’App\u00a0Store…',
    googlePlay: 'En attente de la confirmation de Google\u00a0Play…',
  }),
  stillWaiting: select({
    store:
      'La boutique n’a pas encore répondu. Avec une connexion lente, c’est plus long\u00a0; tes chansons arrivent dès que la boutique confirme\u00a0l’achat.',
    appStore:
      'L’App Store n’a pas encore répondu. Avec une connexion lente, c’est plus long\u00a0; tes chansons arrivent dès que l’App\u00a0Store confirme\u00a0l’achat.',
    googlePlay:
      'Google Play n’a pas encore répondu. Avec une connexion lente, c’est plus long\u00a0; tes chansons arrivent dès que Google\u00a0Play confirme\u00a0l’achat.',
  }),
  notAvailable: 'Les abonnements ne sont pas encore\u00a0disponibles.',
  priceFailed:
    'Le prix n’a pas pu être chargé. Vérifie ta connexion et\u00a0réessaie.',
  offline: 'Tu es hors ligne. Connecte-toi à internet, puis\u00a0réessaie.',
  heldElsewhere:
    'Tu as déjà un abonnement, sur un autre compte. Appuie sur «\u00a0Restaurer les achats\u00a0» pour transférer l’abonnement\u00a0ici.',
  heldElsewhereSignIn:
    'Tu as déjà un abonnement, sur un autre compte. Connecte-toi à ce compte pour utiliser tes chansons, ou appuie sur «\u00a0Restaurer les achats\u00a0» pour transférer l’abonnement\u00a0ici.',
  pending:
    'L’achat est en attente d’approbation. Les chansons arrivent dès qu’il est\u00a0approuvé.',
  purchaseFailed:
    'La boutique n’a pas pu valider l’achat. Réessaie dans un\u00a0instant.',
  noServer:
    'Notre serveur est injoignable, rien n’a été acheté. Réessaie dans un\u00a0instant.',

  // ── The buttons, and the small print ──
  subscribe: 'S’abonner',
  // Not `Abonnement en cours`, which is a subscription one already has.
  subscribing: 'Achat en cours…',
  // MONEY. Both conditions, the account and the confirmed address.
  freeAccount:
    'Créer un compte et confirmer mon adresse e-\u2060mail pour avoir 1\u00a0chanson gratuite par\u00a0mois',
  // MONEY. The store listing's sentence. `L’abonnement`, which opens it there,
  // is the button over this one, and would take a third row.
  terms:
    'Se renouvelle chaque mois jusqu’à annulation, possible à tout moment dans les réglages.',
  restorePurchase: 'Restaurer les achats',
  restoring: 'Restauration…',
  termsLink: 'Conditions',
  privacyLink: 'Confidentialité',

  // ── Once it is bought ──
  subscribed: 'Ton abonnement est actif',
  close: 'Fermer',
  // MONEY.
  songsHere: plural({
    one: 'Tu as maintenant {n}\u00a0chanson par\u00a0mois.',
    many: 'Tu as maintenant {n} de chansons par\u00a0mois.',
    other: 'Tu as maintenant {n}\u00a0chansons par\u00a0mois.',
  }),
  noneLeft: 'Il ne te reste aucune chanson ce\u00a0mois-\u2060ci.',
  songsComing:
    'Tes chansons sont en route. Elles arrivent dans un\u00a0instant.',
  songsLate: 'Tes chansons arrivent d’ici quelques\u00a0minutes.',
  // MONEY. What is left to use, never the songs already made: those stay on
  // the device that made them.
  keepWithAccount: select({
    phone:
      'Avec un compte, tu gardes ton abonnement sur un nouveau téléphone, ainsi que les chansons qu’il te reste à\u00a0utiliser.',
    iPad: 'Avec un compte, tu gardes ton abonnement sur un nouvel iPad, ainsi que les chansons qu’il te reste à\u00a0utiliser.',
    tablet:
      'Avec un compte, tu gardes ton abonnement sur une nouvelle tablette, ainsi que les chansons qu’il te reste à\u00a0utiliser.',
  }),
  signIn: 'Se connecter',
  later: 'Plus tard',
  done: 'Terminé',
  onPhoneSignIn: 'Connecte-toi pour utiliser tes chansons.',
  anotherAccount: 'Utiliser un autre compte',
  onPhoneChecking: 'Recherche de tes chansons…',
  // MONEY.
  onPhoneWithout:
    'Ce compte n’a pas encore l’abonnement. «\u00a0Restaurer les achats\u00a0» le transfère ici depuis tout autre\u00a0compte.',
  onPhoneUnheard:
    'Notre serveur est injoignable. Réessaie dans un\u00a0instant.',
} satisfies Translation<CloudOfferMessages>)
