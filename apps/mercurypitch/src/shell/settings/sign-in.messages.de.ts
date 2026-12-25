// ============================================================
// The sign-in sheet, in German (de-DE): its ways in and its failures
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// `Mit Apple fortfahren` and `Weiter mit Google` are the two companies' own
// German for their buttons, so they do not match.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SignInMessages } from './sign-in.messages'

export const MESSAGES = registerCatalog(
  'i18n:sign-in.de',
  {
    // ── The sheet ──
    sheet: 'Anmelden',
    back: 'Zurück',
    close: 'Schließen',
    titleMethods: 'Anmelden',
    titleEmail: 'Code per E-\u2060Mail anfordern',
    titleCode: 'Sieh in deinem Postfach nach',
    titlePassword: 'Mit Passwort anmelden',
    titleTwofa: 'Code eingeben',

    // ── The ways in ──
    everywhere: select({
      phone:
        'Melde dich auf diesem Handy, auf dem nächsten und im Web immer auf demselben Weg an.',
      iPad: 'Melde dich auf diesem iPad, auf dem nächsten und im Web immer auf demselben Weg an.',
      tablet:
        'Melde dich auf diesem Tablet, auf dem nächsten und im Web immer auf demselben Weg an.',
    }),
    apple: 'Mit Apple fortfahren',
    google: 'Weiter mit Google',
    emailCode: 'Code per E-\u2060Mail anfordern',
    usePassword: 'Lieber mit Passwort anmelden',
    newHere:
      'Neu hier? Dein Konto wird beim Anmelden erstellt, egal auf welchem Weg.',
    accept:
      'Wenn du weitermachst, akzeptierst du die {terms} und die {privacy}, beide auf Englisch.',
    terms: 'Nutzungsbedingungen',
    privacy: 'Datenschutzhinweise',

    // ── An address for a code ──
    emailLabel: 'E-\u2060Mail-Adresse',
    emailCaption:
      'Wir schicken dir einen sechsstelligen Code. Neu hier? Mit dem Code wird dein Konto erstellt, ein Passwort brauchst du nicht.',
    sending: 'Wird gesendet\u00a0…',
    sendCode: 'Code senden',

    // ── The code ──
    codeSent:
      'Ein sechsstelliger Code ist unterwegs an {email}. Er läuft in 10\u00a0Minuten ab.',
    codeLabel: 'Code aus der E-\u2060Mail',
    checking: 'Wird geprüft\u00a0…',
    signIn: 'Anmelden',
    codeResent: 'Ein neuer Code ist unterwegs.',
    codeStillNothing:
      'Immer noch nichts? Prüfe die Adresse und deinen Spam-Ordner, oder versuch es in einer Stunde noch mal.',
    sendAnother: 'Neuen Code senden',

    // ── A password ──
    passwordLabel: 'Passwort',
    signingIn: 'Wird angemeldet\u00a0…',
    forgot: 'Vergessen? Code per E-\u2060Mail anfordern',

    // ── Two-step sign-in ──
    twofaLead:
      'Öffne deine Authentifizierungs-App und gib den sechsstelligen Code ein. Die App nicht zur Hand? Hier geht auch einer deiner Wiederherstellungscodes.',
    twofaLabel: 'Code aus deiner Authentifizierungs-App',
    continue: 'Weiter',

    // ── When it does not work ──
    offlineTitle: 'Mercury Pitch konnte dein Konto nicht erreichen.',
    offlineBody: select({
      phone:
        'Prüfe deine Verbindung und versuch es noch mal. Üben kannst du auf diesem Handy auch so.',
      iPad: 'Prüfe deine Verbindung und versuch es noch mal. Üben kannst du auf diesem iPad auch so.',
      tablet:
        'Prüfe deine Verbindung und versuch es noch mal. Üben kannst du auf diesem Tablet auch so.',
    }),
    providerApple: 'Apple',
    providerGoogle: 'Google',
    unavailable: select({
      phone:
        'Anmelden mit {provider} geht auf diesem Handy nicht. Wähle einen anderen Weg.',
      iPad: 'Anmelden mit {provider} geht auf diesem iPad nicht. Wähle einen anderen Weg.',
      tablet:
        'Anmelden mit {provider} geht auf diesem Tablet nicht. Wähle einen anderen Weg.',
    }),
    invalidToken:
      'Mercury Pitch konnte die Anmeldung mit {provider} nicht abschließen. Versuch es noch mal oder wähle einen anderen Weg.',
    signedIn: 'Angemeldet',
  } satisfies Translation<SignInMessages>,
  { sameAsEnglish: ['providerApple', 'providerGoogle'] },
)
