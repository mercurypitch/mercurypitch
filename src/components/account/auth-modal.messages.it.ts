// ============================================================
// The sign-in window, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// `Ricevi codice via email` leaves out its article: the strip over Home has
// room for 25 characters. `password` is an Italian word as well, and
// feminine.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { AuthModalMessages } from './auth-modal.messages'

export const MESSAGES = registerCatalog(
  'i18n:auth-modal.it',
  {
    title: select({
      login: 'Accedi',
      register: 'Crea il tuo account',
      phone: 'Accedi con il telefono',
      twofa: 'Inserisci il codice',
      'email-code': 'Accedi con un codice',
      confirm: 'Conferma la tua email',
    }),
    close: 'Chiudi',

    // ── Signing in and signing up ──
    lead: 'Progressi e crediti, su tutti i tuoi\u00a0dispositivi.',
    google: 'Continua con Google',
    openingGoogle: 'Apertura di Google…',
    phone: 'Telefono',
    phoneName: 'Accedi con il telefono',
    orEmail: 'oppure via email',
    displayName: 'Nome {optional}',
    optional: '(facoltativo)',
    nameHint: 'Il tuo nome nelle classifiche',
    password: 'Password',
    emailCode: 'Ricevi codice via email',
    passkey: 'Usa una passkey',
    forgot: 'Password dimenticata?',
    mailMe: 'Via email:',
    practiceWeek: 'la mia settimana di pratica',
    updates: 'le novità dell’app',
    create: 'Crea il mio account',
    creating: 'Creazione dell’account…',
    signingIn: 'Accesso in corso…',
    checking: 'Verifica…',
    created: 'Account creato. Ora i tuoi progressi sono\u00a0sincronizzati.',
    newHere: 'È la tua prima volta su MercuryPitch? {create}',
    createOne: 'Crea un account',
    haveOne: 'Hai già un account? {signIn}',
    remembered: 'Ti è tornata in mente la password? {back}',
    ratherPassword: 'Preferisci usare la password? {back}',
    backToSignIn: 'Torna all’accesso',

    // ── A code by email ──
    codeLead:
      'Inserisci l’indirizzo email del tuo account: ti invieremo un codice a sei cifre. Non serve la\u00a0password.',
    codeSent:
      'Se esiste un account per {email}, un codice a sei cifre è in arrivo. Scade tra 10\u00a0minuti.',
    code: 'Codice',
    stillNothing:
      'Ancora niente? Controlla l’indirizzo e la cartella dello spam, oppure riprova tra\u00a0un’ora.',

    // ── Confirming the address ──
    confirmLead:
      'Inserisci la password una volta, così sappiamo che questo account e questa casella di posta sono della stessa persona.',
    confirmByCode:
      'Ti invieremo un codice a sei cifre. Usandolo confermi l’indirizzo, elimini la password attuale e disconnetti gli altri tuoi dispositivi.',
    confirmByCodeOnly:
      'Ti invieremo un codice a sei cifre. Usandolo confermi l’indirizzo e disconnetti gli altri tuoi dispositivi.',
    confirm: 'Conferma email',
    confirming: 'Conferma in corso…',

    // ── The second step ──
    twofaLead:
      'Apri la tua app di autenticazione e inserisci il codice a sei cifre. Non hai l’app con\u00a0te? Qui funziona anche uno dei tuoi codici di\u00a0recupero.',
    startOver: 'Ricomincia',

    // ── The phone ──
    useEmail: 'Accedi con email e password',

    signedIn: 'Accesso riuscito',
  } satisfies Translation<AuthModalMessages>,
  { sameAsEnglish: ['password'] },
)
