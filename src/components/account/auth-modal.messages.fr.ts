// ============================================================
// The sign-in window, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A title is a noun (`Connexion`), a button an infinitive (`Se connecter`).
// `Recevoir un code` leaves out `par e-mail`, for which the strip over Home
// has no room: the form under it asks for the address. `Code` is a French
// word as well.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { AuthModalMessages } from './auth-modal.messages'

export const MESSAGES = registerCatalog(
  'i18n:auth-modal.fr',
  {
    title: select({
      login: 'Connexion',
      register: 'Crée ton compte',
      phone: 'Connexion avec ton téléphone',
      twofa: 'Saisis ton code',
      'email-code': 'Connexion avec un code',
      confirm: 'Confirme ton adresse',
    }),
    close: 'Fermer',

    // ── Signing in and signing up ──
    lead: 'Tes progrès et tes crédits, sur tous tes appareils.',
    google: 'Continuer avec Google',
    openingGoogle: 'Ouverture de Google…',
    phone: 'Téléphone',
    phoneName: 'Se connecter avec mon téléphone',
    orEmail: 'ou par e-\u2060mail',
    displayName: 'Nom de ton compte {optional}',
    optional: '(facultatif)',
    nameHint: 'Ton nom dans les classements',
    password: 'Mot de passe',
    emailCode: 'Recevoir un code',
    passkey: 'Utiliser une clé d’accès',
    forgot: 'Mot de passe oublié\u00a0?',
    mailMe: 'Par e-\u2060mail\u00a0:',
    practiceWeek: 'ma semaine de pratique',
    updates: 'les nouveautés de l’app',
    create: 'Créer mon compte',
    creating: 'Création du compte…',
    signingIn: 'Connexion…',
    checking: 'Vérification…',
    created: 'Compte créé. Tes progrès sont maintenant\u00a0synchronisés.',
    newHere: 'Première fois sur MercuryPitch\u00a0? {create}',
    createOne: 'Créer un compte',
    haveOne: 'Tu as déjà un compte\u00a0? {signIn}',
    remembered: 'Mot de passe retrouvé\u00a0? {back}',
    ratherPassword: 'Tu préfères ton mot de passe\u00a0? {back}',
    backToSignIn: 'Retour à la connexion',

    // ── A code by email ──
    codeLead:
      'Saisis l’adresse e-\u2060mail de ton compte\u00a0: nous t’enverrons un code à six chiffres. Pas besoin de mot de passe.',
    codeSent:
      'Si un compte existe pour {email}, un code à six chiffres est en route. Il expire dans 10\u00a0minutes.',
    code: 'Code',
    stillNothing:
      'Toujours rien\u00a0? Vérifie l’adresse et regarde dans tes spams, ou réessaie dans une heure.',

    // ── Confirming the address ──
    confirmLead:
      'Saisis ton mot de passe une fois, pour que nous sachions que ce compte et cette boîte de réception sont à la même personne.',
    confirmByCode:
      'Nous t’enverrons un code à six chiffres. Il confirme l’adresse, supprime le mot de passe actuel et déconnecte tes autres appareils.',
    confirmByCodeOnly:
      'Nous t’enverrons un code à six chiffres. Il confirme l’adresse et déconnecte tes autres appareils.',
    confirm: 'Confirmer l’adresse',
    confirming: 'Confirmation…',

    // ── The second step ──
    twofaLead:
      'Ouvre ton app d’authentification et saisis le code à six chiffres. Tu ne l’as pas sous la main\u00a0? Un de tes codes de récupération marche aussi ici.',
    startOver: 'Recommencer',

    // ── The phone ──
    useEmail: 'Utiliser mon e-\u2060mail et mon mot de passe',

    signedIn: 'Connexion réussie',
  } satisfies Translation<AuthModalMessages>,
  { sameAsEnglish: ['code'] },
)
