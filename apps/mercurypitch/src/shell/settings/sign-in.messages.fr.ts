// ============================================================
// The sign-in sheet, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
//
//   Connexion        the act, on a title or a line
//   Se connecter     the button

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SignInMessages } from './sign-in.messages'

export const MESSAGES = registerCatalog(
  'i18n:sign-in.fr',
  {
    // ── The sheet ──
    sheet: 'Connexion',
    back: 'Retour',
    close: 'Fermer',
    titleMethods: 'Connexion',
    titleEmail: 'Recevoir un code par\u00a0e-\u2060mail',
    titleCode: 'Regarde tes e-\u2060mails',
    titlePassword: 'Connexion par mot\u00a0de\u00a0passe',
    titleTwofa: 'Saisis ton code',

    // ── The ways in ──
    everywhere: select({
      phone:
        'Connecte-toi toujours de la même façon\u00a0: sur ce téléphone, sur le prochain et sur le web.',
      iPad: 'Connecte-toi toujours de la même façon\u00a0: sur cet iPad, sur le prochain et sur le web.',
      tablet:
        'Connecte-toi toujours de la même façon\u00a0: sur cette tablette, sur la prochaine et sur le web.',
    }),
    apple: 'Continuer avec Apple',
    google: 'Continuer avec Google',
    emailCode: 'Recevoir un code par\u00a0e-\u2060mail',
    usePassword: 'Utiliser un mot de passe',
    newHere:
      'C’est ta première fois ici\u00a0? N’importe laquelle de ces options crée ton compte à la connexion.',
    // The two pages stay in English, so the line says so.
    accept:
      'En continuant, tu acceptes les {terms} et la {privacy} (textes en\u00a0anglais).',
    terms: 'conditions d’utilisation',
    privacy: 'politique de confidentialité',

    // ── An address for a code ──
    emailLabel: 'Adresse e-\u2060mail',
    emailCaption:
      'Nous t’envoyons un code à six chiffres. C’est ta première fois ici\u00a0? Le code crée ton compte, sans mot de passe à choisir.',
    sending: 'Envoi…',
    sendCode: 'Envoyer le code',

    // ── The code ──
    codeSent:
      'Un code à six chiffres est en route vers {email}. Il expire dans 10\u00a0minutes.',
    codeLabel: 'Code reçu par e-\u2060mail',
    checking: 'Vérification…',
    signIn: 'Se connecter',
    codeResent: 'Un autre code est en route.',
    codeStillNothing:
      'Toujours rien\u00a0? Vérifie l’adresse et regarde dans tes spams, ou réessaie dans une heure.',
    sendAnother: 'Envoyer un autre code',

    // ── A password ──
    passwordLabel: 'Mot de passe',
    signingIn: 'Connexion…',
    forgot: 'Oublié\u00a0? Recevoir un code par\u00a0e-\u2060mail',

    // ── Two-step sign-in ──
    twofaLead:
      'Ouvre ton app d’authentification et saisis le code à six chiffres. Tu ne l’as pas sous la main\u00a0? Un de tes codes de récupération marche aussi ici.',
    twofaLabel: 'Code de ton app d’authentification',
    continue: 'Continuer',

    // ── When it does not work ──
    offlineTitle: 'Mercury Pitch n’a pas pu accéder à ton compte.',
    offlineBody: select({
      phone:
        'Vérifie ta connexion internet et réessaie. Tu peux continuer à t’entraîner sur ce téléphone.',
      iPad: 'Vérifie ta connexion internet et réessaie. Tu peux continuer à t’entraîner sur cet iPad.',
      tablet:
        'Vérifie ta connexion internet et réessaie. Tu peux continuer à t’entraîner sur cette tablette.',
    }),
    providerApple: 'Apple',
    providerGoogle: 'Google',
    unavailable: select({
      phone:
        'La connexion avec {provider} n’est pas disponible sur ce téléphone. Choisis un autre moyen.',
      iPad: 'La connexion avec {provider} n’est pas disponible sur cet iPad. Choisis un autre moyen.',
      tablet:
        'La connexion avec {provider} n’est pas disponible sur cette tablette. Choisis un autre moyen.',
    }),
    invalidToken:
      'Mercury Pitch n’a pas pu terminer la connexion avec {provider}. Réessaie ou choisis un autre moyen.',
    signedIn: 'Connexion réussie',
  } satisfies Translation<SignInMessages>,
  { sameAsEnglish: ['providerApple', 'providerGoogle'] },
)
