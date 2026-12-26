// ============================================================
// The sign-in sheet, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// `Continua con Apple` and `Continua con Google` are the two companies' own
// Italian for their buttons.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SignInMessages } from './sign-in.messages'

export const MESSAGES = registerCatalog(
  'i18n:sign-in.it',
  {
    // ── The sheet ──
    sheet: 'Accedi',
    back: 'Indietro',
    close: 'Chiudi',
    titleMethods: 'Accedi',
    titleEmail: 'Ricevi un codice via\u00a0email',
    titleCode: 'Controlla la posta',
    titlePassword: 'Accedi con una\u00a0password',
    titleTwofa: 'Inserisci il codice',

    // ── The ways in ──
    everywhere: select({
      phone:
        'Accedi sempre allo stesso modo: su questo telefono, sul prossimo e sul\u00a0web.',
      iPad: 'Accedi sempre allo stesso modo: su questo iPad, sul prossimo e sul\u00a0web.',
      tablet:
        'Accedi sempre allo stesso modo: su questo tablet, sul prossimo e sul\u00a0web.',
    }),
    apple: 'Continua con Apple',
    google: 'Continua con Google',
    emailCode: 'Ricevi un codice via\u00a0email',
    usePassword: 'Usa una password',
    newHere:
      'È la tua prima volta qui? Ognuna di queste opzioni crea il tuo account al primo\u00a0accesso.',
    // The two pages stay in English, so the line says so. The second article
    // stands in its link: a link is a box of its own here, and a row could
    // end after `l’`.
    accept:
      'Se continui, accetti i {terms} e {privacy} (testi\u00a0in\u00a0inglese).',
    terms: 'termini di utilizzo',
    privacy: 'l’informativa sulla privacy',

    // ── An address for a code ──
    emailLabel: 'Indirizzo email',
    emailCaption:
      'Ti inviamo un codice a sei cifre. È la tua prima volta qui? Il codice crea il tuo account: non serve scegliere una\u00a0password.',
    sending: 'Invio…',
    sendCode: 'Invia il codice',

    // ── The code ──
    codeSent:
      'Un codice a sei cifre è in arrivo all’indirizzo {email}. Scade tra 10\u00a0minuti.',
    codeLabel: 'Codice ricevuto via email',
    checking: 'Verifica…',
    signIn: 'Accedi',
    codeResent: 'Un altro codice è in arrivo.',
    codeStillNothing:
      'Ancora niente? Controlla l’indirizzo e la cartella dello spam, oppure riprova tra\u00a0un’ora.',
    sendAnother: 'Invia un altro codice',

    // ── A password ──
    passwordLabel: 'Password',
    signingIn: 'Accesso in corso…',
    // Under the password's field, so `Dimenticata` is of the password.
    forgot: 'Dimenticata? Ricevi un codice via\u00a0email',

    // ── Two-step sign-in ──
    twofaLead:
      'Apri la tua app di autenticazione e inserisci il codice a sei cifre. Non hai l’app con\u00a0te? Qui funziona anche uno dei tuoi codici di\u00a0recupero.',
    twofaLabel: 'Codice della tua app di autenticazione',
    continue: 'Continua',

    // ── When it does not work ──
    offlineTitle:
      'Mercury Pitch non ha potuto raggiungere il tuo\u00a0account.',
    offlineBody: select({
      phone:
        'Controlla la connessione e riprova. Intanto puoi continuare a esercitarti su questo\u00a0telefono.',
      iPad: 'Controlla la connessione e riprova. Intanto puoi continuare a esercitarti su questo\u00a0iPad.',
      tablet:
        'Controlla la connessione e riprova. Intanto puoi continuare a esercitarti su questo\u00a0tablet.',
    }),
    providerApple: 'Apple',
    providerGoogle: 'Google',
    unavailable: select({
      phone:
        'L’accesso con {provider} non è disponibile su questo telefono. Scegli un altro\u00a0modo.',
      iPad: 'L’accesso con {provider} non è disponibile su questo iPad. Scegli un altro\u00a0modo.',
      tablet:
        'L’accesso con {provider} non è disponibile su questo tablet. Scegli un altro\u00a0modo.',
    }),
    invalidToken:
      'Mercury Pitch non ha potuto completare l’accesso con {provider}. Riprova o scegli un altro\u00a0modo.',
    signedIn: 'Accesso riuscito',
  } satisfies Translation<SignInMessages>,
  { sameAsEnglish: ['passwordLabel', 'providerApple', 'providerGoogle'] },
)
