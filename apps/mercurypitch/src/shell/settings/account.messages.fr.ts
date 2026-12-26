// ============================================================
// The account, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). A
// take is an `enregistrement` here: these lines are about its sound, and
// where that is kept.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { AccountMessages } from './account.messages'

export const MESSAGES = registerCatalog('i18n:account.fr', {
  // ── Settings' first row, with no account on the device ──
  rowLabel: 'Compte',
  rowSub: select({
    phone: 'Tu t’entraînes sur ce téléphone',
    iPad: 'Tu t’entraînes sur cet iPad',
    tablet: 'Tu t’entraînes sur cette tablette',
  }),
  rowValue: 'Se connecter',
  moreSignedOut: 'Connecte-toi et garde tes\u00a0séances',

  // ── The Account screen, with no account ──
  noAccountTitle: 'Pas encore de compte',
  noAccountBody: select({
    phone: 'Toutes tes séances sont gardées sur ce téléphone.',
    iPad: 'Toutes tes séances sont gardées sur cet iPad.',
    tablet: 'Toutes tes séances sont gardées sur cette tablette.',
  }),
  signedOutTitle: 'Aucun compte connecté',
  signedOutBody: select({
    phone:
      'Tu retrouveras l’historique de ton compte en te connectant. Toutes tes séances sont gardées sur ce téléphone.',
    iPad: 'Tu retrouveras l’historique de ton compte en te connectant. Toutes tes séances sont gardées sur cet iPad.',
    tablet:
      'Tu retrouveras l’historique de ton compte en te connectant. Toutes tes séances sont gardées sur cette tablette.',
  }),
  addsTitle: 'Avec un compte',
  promiseHistory: 'L’historique de tes séances, gardé en ligne',
  promiseNext: select({
    phone: 'Sur ton prochain téléphone et sur le web',
    iPad: 'Sur ton prochain iPad et sur le web',
    tablet: 'Sur ta prochaine tablette et sur le web',
  }),
  promiseLost: select({
    phone: 'Toujours à toi si tu perds ce téléphone',
    iPad: 'Toujours à toi si tu perds cet iPad',
    tablet: 'Toujours à toi si tu perds cette tablette',
  }),
  takesStay: select({
    phone: 'Tes enregistrements restent sur ce téléphone.',
    iPad: 'Tes enregistrements restent sur cet iPad.',
    tablet: 'Tes enregistrements restent sur cette tablette.',
  }),
  signInOrCreate: 'Se connecter ou créer un compte',

  // ── The Account screen, signed in ──
  displayName: 'Ton compte',
  provider: select({
    apple: 'Connexion avec Apple',
    google: 'Connexion avec Google',
    email: 'Connexion par e-\u2060mail',
  }),
  relayNote:
    'Ton adresse privée d’Apple. Note-la bien\u00a0: sur le web ou sur Android, elle te permet de te connecter avec un code reçu par e-\u2060mail.',
  copyAddress: 'Copier l’adresse',
  addressCopied: 'Adresse copiée',
  copyFailed:
    'L’adresse n’a pas pu être copiée. Garde le doigt appuyé dessus pour la copier.',
  // `il` in offlineBody is the account.
  offlineTitle: 'Ton compte est injoignable pour l’instant.',
  offlineBody: select({
    phone:
      'Il est toujours actif sur ce téléphone, et tes séances ici sont à\u00a0l’abri.',
    iPad: 'Il est toujours actif sur cet iPad, et tes séances ici sont à\u00a0l’abri.',
    tablet:
      'Il est toujours actif sur cette tablette, et tes séances ici sont à\u00a0l’abri.',
  }),
  tryAgain: 'Réessayer',

  // ── The account's own settings ──
  name: 'Nom',
  twoStep: 'Connexion en deux étapes',
  twoStepOff: select({
    phone: 'Active-la sur le web. Ce téléphone te demandera le code.',
    iPad: 'Active-la sur le web. Cet iPad te demandera le code.',
    tablet: 'Active-la sur le web. Cette tablette te demandera le code.',
  }),
  twoStepOn: select({
    phone: 'Modifie-la sur le web. Ce téléphone te demande le code.',
    iPad: 'Modifie-la sur le web. Cet iPad te demande le code.',
    tablet: 'Modifie-la sur le web. Cette tablette te demande le code.',
  }),
  on: 'Activée',
  off: 'Désactivée',
  devices: 'Appareils',
  devicesHere: select({
    phone: 'Ce téléphone',
    iPad: 'Cet iPad',
    tablet: 'Cette tablette',
  }),
  devicesPhone: plural({
    one: 'Ce téléphone et {n} autre appareil',
    many: 'Ce téléphone et {n} d’autres appareils',
    other: 'Ce téléphone et {n} autres appareils',
  }),
  devicesIpad: plural({
    one: 'Cet iPad et {n} autre appareil',
    many: 'Cet iPad et {n} d’autres appareils',
    other: 'Cet iPad et {n} autres appareils',
  }),
  devicesTablet: plural({
    one: 'Cette tablette et {n} autre appareil',
    many: 'Cette tablette et {n} d’autres appareils',
    other: 'Cette tablette et {n} autres appareils',
  }),
  blocked: 'Personnes bloquées',
  news: 'Nouveautés par e-\u2060mail',
  newsOn: 'Tu recevras un e-\u2060mail à chaque grande nouveauté',
  newsOff: 'Tu ne reçois plus les nouveautés par e-\u2060mail',
  boards: 'Afficher mon nom en\u00a0public',
  boardsSub: 'Dans les ligues, sur Legend et au classement',
  boardsOn: 'Ton nom apparaît dans les classements publics',
  boardsOff:
    'Ton nom n’apparaît plus dans aucun classement public, ni sur les anciens podiums',
  boardsNotSaved: 'Ce choix n’a pas pu être enregistré. Réessaie.',

  // ── Signing out ──
  signOut: 'Se déconnecter',
  signOutTitle: 'Se déconnecter\u00a0?',
  signOutText: select({
    phone:
      'Tes séances restent sur ce téléphone. Tu peux te reconnecter quand tu veux pour retrouver l’historique de ton\u00a0compte.',
    iPad: 'Tes séances restent sur cet iPad. Tu peux te reconnecter quand tu veux pour retrouver l’historique de ton\u00a0compte.',
    tablet:
      'Tes séances restent sur cette tablette. Tu peux te reconnecter quand tu veux pour retrouver l’historique de ton\u00a0compte.',
  }),
  signOutConfirm: 'Se déconnecter',
  signedOut: 'Déconnexion réussie',

  // ── After signing in to an account that already had a history ──
  fillLead: select({
    phone: 'L’historique de ton compte est maintenant sur ce téléphone\u00a0:',
    iPad: 'L’historique de ton compte est maintenant sur cet iPad\u00a0:',
    tablet:
      'L’historique de ton compte est maintenant sur cette tablette\u00a0:',
  }),
  fillNone: 'pas encore de séance ni d’empreinte vocale.',
  fillCounts: '{runs} et {voiceprints}.',
  fillRuns: plural({
    one: '{n} séance',
    many: '{n} de séances',
    other: '{n} séances',
  }),
  fillVoiceprints: plural({
    one: '{n} empreinte vocale',
    many: '{n} d’empreintes vocales',
    other: '{n} empreintes vocales',
  }),
  fillTakes: 'Les enregistrements restent sur l’appareil qui les a gardés.',
  fillFailedTitle: 'L’historique de ton compte n’a pas pu être chargé.',
  fillFailedBody: select({
    phone: 'Ce que ce téléphone a gardé est toujours là.',
    iPad: 'Ce que cet iPad a gardé est toujours là.',
    tablet: 'Ce que cette tablette a gardé est toujours là.',
  }),

  // ── The screen that changes the account's name ──
  nameLabel: 'Nom',
  nameHint: 'Affiché dans les classements et sur ce que tu partages.',
  nameEmpty: 'Le nom ne peut pas être vide.',
  saving: 'Un instant…',
  save: 'Enregistrer',
  nameSaved: 'Nom mis à jour',

  // ── Storage: where each kind of record is kept ──
  // The question over it counts from 1, so the line names no number.
  clearTakes: select({
    phone:
      'Ce que tu effaces n’existe que sur ce téléphone et ne pourra pas être récupéré. Ton historique et tes empreintes vocales restent.',
    iPad: 'Ce que tu effaces n’existe que sur cet iPad et ne pourra pas être récupéré. Ton historique et tes empreintes vocales restent.',
    tablet:
      'Ce que tu effaces n’existe que sur cette tablette et ne pourra pas être récupéré. Ton historique et tes empreintes vocales restent.',
  }),
  clearPrintsAccount: select({
    phone:
      'Les copies sur ce téléphone seront effacées. Ton compte garde celles qu’il contient.',
    iPad: 'Les copies sur cet iPad seront effacées. Ton compte garde celles qu’il contient.',
    tablet:
      'Les copies sur cette tablette seront effacées. Ton compte garde celles qu’il contient.',
  }),
  clearPrintsOnline: select({
    phone:
      'Les copies sur ce téléphone seront effacées. Les copies gardées en ligne avec ton historique restent.',
    iPad: 'Les copies sur cet iPad seront effacées. Les copies gardées en ligne avec ton historique restent.',
    tablet:
      'Les copies sur cette tablette seront effacées. Les copies gardées en ligne avec ton historique restent.',
  }),
  clearPrintsHere: select({
    phone:
      'Ce que tu effaces n’existe que sur ce téléphone et ne pourra pas être récupéré. Ton historique et tes enregistrements restent.',
    iPad: 'Ce que tu effaces n’existe que sur cet iPad et ne pourra pas être récupéré. Ton historique et tes enregistrements restent.',
    tablet:
      'Ce que tu effaces n’existe que sur cette tablette et ne pourra pas être récupéré. Ton historique et tes enregistrements restent.',
  }),
  // The line under Storage's first row, in the same narrow column.
  takesPhone: plural({
    one: '{n} enregis\u00adtrement, sur ce téléphone seulement',
    many: '{n} d’enregis\u00adtrements, sur ce téléphone seulement',
    other: '{n} enregis\u00adtrements, sur ce téléphone seulement',
  }),
  takesIpad: plural({
    one: '{n} enregis\u00adtrement, sur cet iPad seulement',
    many: '{n} d’enregis\u00adtrements, sur cet iPad seulement',
    other: '{n} enregis\u00adtrements, sur cet iPad seulement',
  }),
  takesTablet: plural({
    one: '{n} enregis\u00adtrement, sur cette tablette seulement',
    many: '{n} d’enregis\u00adtrements, sur cette tablette seulement',
    other: '{n} enregis\u00adtrements, sur cette tablette seulement',
  }),
} satisfies Translation<AccountMessages>)
