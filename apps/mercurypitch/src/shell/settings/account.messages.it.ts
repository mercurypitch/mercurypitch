// ============================================================
// The account, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). A
// take is a `registrazione` here: these lines are about its sound, and
// where that is kept.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { AccountMessages } from './account.messages'

export const MESSAGES = registerCatalog(
  'i18n:account.it',
  {
    // ── Settings' first row, with no account on the device ──
    rowLabel: 'Account',
    rowSub: select({
      phone: 'Ti eserciti su questo\u00a0telefono',
      iPad: 'Ti eserciti su questo\u00a0iPad',
      tablet: 'Ti eserciti su questo\u00a0tablet',
    }),
    rowValue: 'Accedi',
    moreSignedOut: 'Accedi e conserva le tue\u00a0sessioni',

    // ── The Account screen, with no account ──
    noAccountTitle: 'Ancora nessun\u00a0account',
    noAccountBody: select({
      phone: 'Tutte le tue sessioni sono conservate su questo\u00a0telefono.',
      iPad: 'Tutte le tue sessioni sono conservate su questo\u00a0iPad.',
      tablet: 'Tutte le tue sessioni sono conservate su questo\u00a0tablet.',
    }),
    signedOutTitle: 'Nessun account\u00a0collegato',
    signedOutBody: select({
      phone:
        'Quando accedi, ritrovi la cronologia del tuo account. Tutte le tue sessioni sono conservate su questo\u00a0telefono.',
      iPad: 'Quando accedi, ritrovi la cronologia del tuo account. Tutte le tue sessioni sono conservate su questo\u00a0iPad.',
      tablet:
        'Quando accedi, ritrovi la cronologia del tuo account. Tutte le tue sessioni sono conservate su questo\u00a0tablet.',
    }),
    addsTitle: 'Con un account',
    promiseHistory: 'La cronologia delle tue sessioni, conservata\u00a0online',
    promiseNext: select({
      phone: 'Sul tuo prossimo telefono e\u00a0sul\u00a0web',
      iPad: 'Sul tuo prossimo iPad e\u00a0sul\u00a0web',
      tablet: 'Sul tuo prossimo tablet e\u00a0sul\u00a0web',
    }),
    // `tua` is the history, two rows above. `Sempre tua` ends a love letter.
    promiseLost: select({
      phone: 'Resta tua, anche se perdi questo\u00a0telefono',
      iPad: 'Resta tua, anche se perdi questo\u00a0iPad',
      tablet: 'Resta tua, anche se perdi questo\u00a0tablet',
    }),
    takesStay: select({
      phone: 'Le registrazioni restano su questo\u00a0telefono.',
      iPad: 'Le registrazioni restano su questo\u00a0iPad.',
      tablet: 'Le registrazioni restano su questo\u00a0tablet.',
    }),
    signInOrCreate: 'Accedi o crea un account',

    // ── The Account screen, signed in ──
    displayName: 'Il tuo account',
    provider: select({
      apple: 'Accesso con Apple',
      google: 'Accesso con Google',
      email: 'Accesso via email',
    }),
    relayNote:
      'Il tuo indirizzo privato di Apple. Annotalo: sul web o su Android ti serve per accedere con un codice ricevuto via\u00a0email.',
    copyAddress: 'Copia l’indirizzo',
    addressCopied: 'Indirizzo copiato',
    copyFailed:
      'L’indirizzo non è stato copiato. Tienilo premuto per\u00a0copiarlo.',
    offlineTitle: 'Il tuo account non è raggiungibile al\u00a0momento.',
    // Read behind the title: what is still active is the account.
    offlineBody: select({
      phone:
        'L’accesso è ancora attivo su questo telefono, e le tue sessioni qui sono al\u00a0sicuro.',
      iPad: 'L’accesso è ancora attivo su questo iPad, e le tue sessioni qui sono al\u00a0sicuro.',
      tablet:
        'L’accesso è ancora attivo su questo tablet, e le tue sessioni qui sono al\u00a0sicuro.',
    }),
    tryAgain: 'Riprova',

    // ── The account's own settings ──
    name: 'Nome',
    twoStep: 'Verifica in due\u00a0passaggi',
    twoStepOff: select({
      phone: 'Attivala sul web. Questo telefono ti chiederà il\u00a0codice.',
      iPad: 'Attivala sul web. Questo iPad ti chiederà il\u00a0codice.',
      tablet: 'Attivala sul web. Questo tablet ti chiederà il\u00a0codice.',
    }),
    twoStepOn: select({
      phone: 'Modificala sul web. Questo telefono ti chiede il\u00a0codice.',
      iPad: 'Modificala sul web. Questo iPad ti chiede il\u00a0codice.',
      tablet: 'Modificala sul web. Questo tablet ti chiede il\u00a0codice.',
    }),
    // `Attiva` alone would be the order to turn it on.
    on: 'Attivata',
    off: 'Disattivata',
    devices: 'Dispositivi',
    devicesHere: select({
      phone: 'Questo telefono',
      iPad: 'Questo iPad',
      tablet: 'Questo tablet',
    }),
    devicesPhone: plural({
      one: 'Questo telefono e {n}\u00a0altro\u00a0dispositivo',
      many: 'Questo telefono e altri\u00a0{n}\u00a0di dispositivi',
      other: 'Questo telefono e altri\u00a0{n}\u00a0dispositivi',
    }),
    devicesIpad: plural({
      one: 'Questo iPad e {n}\u00a0altro\u00a0dispositivo',
      many: 'Questo iPad e altri\u00a0{n}\u00a0di dispositivi',
      other: 'Questo iPad e altri\u00a0{n}\u00a0dispositivi',
    }),
    devicesTablet: plural({
      one: 'Questo tablet e {n}\u00a0altro\u00a0dispositivo',
      many: 'Questo tablet e altri\u00a0{n}\u00a0di dispositivi',
      other: 'Questo tablet e altri\u00a0{n}\u00a0dispositivi',
    }),
    blocked: 'Persone bloccate',
    news: 'Novità via email',
    newsOn: 'Ti scriveremo quando c’è una novità\u00a0importante',
    newsOff: 'Non riceverai più le novità via\u00a0email',
    boards: 'Mostra il mio nome in\u00a0pubblico',
    boardsSub: 'Leghe, Legend e classifica',
    boardsOn: 'Il tuo nome compare nelle classifiche\u00a0pubbliche',
    boardsOff:
      'Il tuo nome non compare più in nessuna classifica pubblica, nemmeno sui podi\u00a0passati',
    boardsNotSaved: 'La scelta non è stata\u00a0salvata. Riprova.',

    // ── Signing out ──
    signOut: 'Esci dall’account',
    signOutTitle: 'Uscire dall’account?',
    signOutText: select({
      phone:
        'Le tue sessioni restano su questo telefono. Accedi di nuovo quando vuoi per ritrovare la cronologia del tuo\u00a0account.',
      iPad: 'Le tue sessioni restano su questo iPad. Accedi di nuovo quando vuoi per ritrovare la cronologia del tuo\u00a0account.',
      tablet:
        'Le tue sessioni restano su questo tablet. Accedi di nuovo quando vuoi per ritrovare la cronologia del tuo\u00a0account.',
    }),
    signOutConfirm: 'Esci',
    signedOut: 'Account scollegato',

    // ── After signing in to an account that already had a history ──
    fillLead: select({
      phone: 'La cronologia del tuo account ora è su questo telefono:',
      iPad: 'La cronologia del tuo account ora è su questo iPad:',
      tablet: 'La cronologia del tuo account ora è su questo tablet:',
    }),
    fillNone: 'per ora nessuna sessione e nessuna impronta\u00a0vocale.',
    fillCounts: '{runs} e {voiceprints}.',
    fillRuns: plural({
      one: '{n}\u00a0sessione',
      many: '{n}\u00a0di sessioni',
      other: '{n}\u00a0sessioni',
    }),
    fillVoiceprints: plural({
      one: '{n}\u00a0impronta vocale',
      many: '{n}\u00a0di impronte vocali',
      other: '{n}\u00a0impronte vocali',
    }),
    fillTakes:
      'Le registrazioni restano sul dispositivo dove le hai\u00a0conservate.',
    fillFailedTitle: 'La cronologia del tuo account non si è caricata.',
    fillFailedBody: select({
      phone: 'Quello che questo telefono ha conservato è ancora qui.',
      iPad: 'Quello che questo iPad ha conservato è ancora qui.',
      tablet: 'Quello che questo tablet ha conservato è ancora qui.',
    }),

    // ── The screen that changes the account's name ──
    nameLabel: 'Nome',
    nameHint: 'Si vede nelle classifiche e in quello che\u00a0condividi.',
    nameEmpty: 'Il nome non può essere vuoto.',
    saving: 'Salvataggio…',
    save: 'Salva',
    nameSaved: 'Nome aggiornato',

    // ── Storage: where each kind of record is kept ──
    // The question over it counts from 1, so the line names no number.
    clearTakes: select({
      phone:
        'Quello che elimini è solo su questo telefono, quindi non si potrà recuperare. La cronologia e le impronte vocali\u00a0restano.',
      iPad: 'Quello che elimini è solo su questo iPad, quindi non si potrà recuperare. La cronologia e le impronte vocali\u00a0restano.',
      tablet:
        'Quello che elimini è solo su questo tablet, quindi non si potrà recuperare. La cronologia e le impronte vocali\u00a0restano.',
    }),
    clearPrintsAccount: select({
      phone:
        'Le copie su questo telefono verranno eliminate. Il tuo account conserva quelle che\u00a0contiene.',
      iPad: 'Le copie su questo iPad verranno eliminate. Il tuo account conserva quelle che\u00a0contiene.',
      tablet:
        'Le copie su questo tablet verranno eliminate. Il tuo account conserva quelle che\u00a0contiene.',
    }),
    clearPrintsOnline: select({
      phone:
        'Le copie su questo telefono verranno eliminate. Quelle conservate online con la tua cronologia\u00a0restano.',
      iPad: 'Le copie su questo iPad verranno eliminate. Quelle conservate online con la tua cronologia\u00a0restano.',
      tablet:
        'Le copie su questo tablet verranno eliminate. Quelle conservate online con la tua cronologia\u00a0restano.',
    }),
    clearPrintsHere: select({
      phone:
        'Quello che elimini è solo su questo telefono, quindi non si potrà recuperare. La cronologia e le registrazioni\u00a0restano.',
      iPad: 'Quello che elimini è solo su questo iPad, quindi non si potrà recuperare. La cronologia e le registrazioni\u00a0restano.',
      tablet:
        'Quello che elimini è solo su questo tablet, quindi non si potrà recuperare. La cronologia e le registrazioni\u00a0restano.',
    }),
    // The line under Storage's first row, in the same narrow column.
    takesPhone: plural({
      one: '{n}\u00a0regi\u00adstra\u00adzione, solo su questo telefono',
      many: '{n}\u00a0di regi\u00adstra\u00adzioni, solo su questo telefono',
      other: '{n}\u00a0regi\u00adstra\u00adzioni, solo su questo telefono',
    }),
    takesIpad: plural({
      one: '{n}\u00a0regi\u00adstra\u00adzione, solo su questo iPad',
      many: '{n}\u00a0di regi\u00adstra\u00adzioni, solo su questo iPad',
      other: '{n}\u00a0regi\u00adstra\u00adzioni, solo su questo iPad',
    }),
    takesTablet: plural({
      one: '{n}\u00a0regi\u00adstra\u00adzione, solo su questo tablet',
      many: '{n}\u00a0di regi\u00adstra\u00adzioni, solo su questo tablet',
      other: '{n}\u00a0regi\u00adstra\u00adzioni, solo su questo tablet',
    }),
  } satisfies Translation<AccountMessages>,
  { sameAsEnglish: ['rowLabel'] },
)
