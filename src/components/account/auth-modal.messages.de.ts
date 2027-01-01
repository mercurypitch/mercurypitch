// ============================================================
// The sign-in window, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// `optional` and `Code` are German words as well. A password one has forgotten
// comes back by itself, so it is `wieder eingefallen`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { AuthModalMessages } from './auth-modal.messages'

export const MESSAGES = registerCatalog(
  'i18n:auth-modal.de',
  {
    title: select({
      login: 'Anmelden',
      register: 'Konto erstellen',
      phone: 'Mit dem Handy anmelden',
      twofa: 'Code eingeben',
      'email-code': 'Mit einem Code anmelden',
      confirm: 'E-\u2060Mail-Adresse bestätigen',
    }),
    close: 'Schließen',

    // ── Signing in and signing up ──
    lead: 'Dein Fortschritt und dein Guthaben, auf jedem Gerät.',
    google: 'Weiter mit Google',
    openingGoogle: 'Google wird geöffnet\u00a0…',
    phone: 'Handy',
    phoneName: 'Mit dem Handy anmelden',
    orEmail: 'oder per E-\u2060Mail',
    displayName: 'Name {optional}',
    optional: '(optional)',
    nameHint: 'Dein Name auf Bestenlisten',
    password: 'Passwort',
    emailCode: 'Code per E-\u2060Mail anfordern',
    passkey: 'Mit Passkey anmelden',
    forgot: 'Passwort vergessen?',
    mailMe: 'Per E-\u2060Mail:',
    practiceWeek: 'meine Übungswoche',
    updates: 'Neuigkeiten zur App',
    create: 'Konto erstellen',
    creating: 'Konto wird erstellt\u00a0…',
    signingIn: 'Wird angemeldet\u00a0…',
    checking: 'Wird geprüft\u00a0…',
    created: 'Konto erstellt. Dein Fortschritt wird jetzt\u00a0synchronisiert.',
    newHere: 'Neu bei MercuryPitch? {create}',
    createOne: 'Konto erstellen',
    haveOne: 'Du hast schon ein Konto? {signIn}',
    remembered: 'Passwort wieder eingefallen? {back}',
    ratherPassword: 'Lieber mit Passwort anmelden? {back}',
    backToSignIn: 'Zurück zur Anmeldung',

    // ── A code by email ──
    codeLead:
      'Gib die E-\u2060Mail-Adresse deines Kontos ein. Wir schicken dir einen sechsstelligen Code, ein Passwort brauchst du nicht.',
    codeSent:
      'Wenn es ein Konto für {email} gibt, ist ein sechsstelliger Code unterwegs. Er läuft in 10\u00a0Minuten ab.',
    code: 'Code',
    stillNothing:
      'Immer noch nichts? Prüfe die Adresse und deinen Spam-Ordner, oder versuch es in einer Stunde noch\u00a0mal.',

    // ── Confirming the address ──
    confirmLead:
      'Gib einmal dein Passwort ein. So wissen wir, dass dieses Konto und dieses Postfach derselben Person gehören.',
    confirmByCode:
      'Wir schicken dir einen sechsstelligen Code. Damit bestätigst du die Adresse, das bisherige Passwort wird entfernt und deine anderen Geräte werden abgemeldet.',
    confirmByCodeOnly:
      'Wir schicken dir einen sechsstelligen Code. Damit bestätigst du die Adresse, und deine anderen Geräte werden abgemeldet.',
    confirm: 'Adresse bestätigen',
    confirming: 'Wird bestätigt\u00a0…',

    // ── The second step ──
    twofaLead:
      'Öffne deine Authentifizierungs-App und gib den sechsstelligen Code ein. Die App nicht zur Hand? Hier geht auch einer deiner Wiederherstellungscodes.',
    startOver: 'Noch mal von vorn',

    // ── The phone ──
    useEmail: 'Mit E-\u2060Mail und Passwort anmelden',

    signedIn: 'Angemeldet',
  } satisfies Translation<AuthModalMessages>,
  { sameAsEnglish: ['optional', 'code'] },
)
