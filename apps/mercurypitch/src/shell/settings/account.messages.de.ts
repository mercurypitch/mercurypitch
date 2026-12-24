// ============================================================
// The account, in German (de-DE): the screen, its row, and what stays
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). A
// take has its sound here, so it is `die Aufnahme`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { AccountMessages } from './account.messages'

export const MESSAGES = registerCatalog(
  'i18n:account.de',
  {
    // ── Settings' first row, with no account on the device ──
    rowLabel: 'Konto',
    rowSub: select({
      phone: 'Du übst auf diesem Handy',
      iPad: 'Du übst auf diesem iPad',
      tablet: 'Du übst auf diesem Tablet',
    }),
    rowValue: 'Anmelden',
    moreSignedOut: 'Anmelden und Runden behalten',

    // ── The Account screen, with no account ──
    noAccountTitle: 'Noch kein Konto',
    noAccountBody: select({
      phone: 'Alles, was du übst, wird auf diesem Handy gespeichert.',
      iPad: 'Alles, was du übst, wird auf diesem iPad gespeichert.',
      tablet: 'Alles, was du übst, wird auf diesem Tablet gespeichert.',
    }),
    signedOutTitle: 'Abgemeldet',
    signedOutBody: select({
      phone:
        'Den Verlauf deines Kontos siehst du wieder, wenn du dich anmeldest. Alles, was du übst, wird auf diesem Handy gespeichert.',
      iPad: 'Den Verlauf deines Kontos siehst du wieder, wenn du dich anmeldest. Alles, was du übst, wird auf diesem iPad gespeichert.',
      tablet:
        'Den Verlauf deines Kontos siehst du wieder, wenn du dich anmeldest. Alles, was du übst, wird auf diesem Tablet gespeichert.',
    }),
    addsTitle: 'Das bringt dir ein Konto',
    promiseHistory: select({
      phone: 'Dein ganzer Verlauf, nicht nur der auf diesem Handy',
      iPad: 'Dein ganzer Verlauf, nicht nur der auf diesem iPad',
      tablet: 'Dein ganzer Verlauf, nicht nur der auf diesem Tablet',
    }),
    promiseNext: select({
      phone: 'Auf deinem nächsten Handy und im Web',
      iPad: 'Auf deinem nächsten iPad und im Web',
      tablet: 'Auf deinem nächsten Tablet und im Web',
    }),
    promiseLost: select({
      phone: 'Bleibt dir auch, wenn dieses Handy verloren geht',
      iPad: 'Bleibt dir auch, wenn dieses iPad verloren geht',
      tablet: 'Bleibt dir auch, wenn dieses Tablet verloren geht',
    }),
    takesStay: select({
      phone: 'Aufnahmen bleiben auf diesem Handy.',
      iPad: 'Aufnahmen bleiben auf diesem iPad.',
      tablet: 'Aufnahmen bleiben auf diesem Tablet.',
    }),
    signInOrCreate: 'Anmelden oder Konto erstellen',

    // ── The Account screen, signed in ──
    displayName: 'Dein Konto',
    provider: select({
      apple: 'Angemeldet mit Apple',
      google: 'Angemeldet mit Google',
      email: 'Angemeldet per E-Mail',
    }),
    relayNote:
      'Deine private Adresse von Apple. Notier sie dir: Damit meldest du dich im Web oder auf Android an, mit einem Code per E-Mail.',
    copyAddress: 'Adresse kopieren',
    addressCopied: 'Adresse kopiert',
    copyFailed:
      'Die Adresse konnte nicht kopiert werden. Halte sie gedrückt, um sie zu kopieren.',
    offlineTitle: 'Dein Konto ist gerade nicht erreichbar.',
    offlineBody: select({
      phone:
        'Du bist auf diesem Handy weiterhin angemeldet, und was du hier geübt hast, ist sicher.',
      iPad: 'Du bist auf diesem iPad weiterhin angemeldet, und was du hier geübt hast, ist sicher.',
      tablet:
        'Du bist auf diesem Tablet weiterhin angemeldet, und was du hier geübt hast, ist sicher.',
    }),
    tryAgain: 'Noch mal versuchen',

    // ── The account's own settings ──
    name: 'Name',
    twoStep: 'Anmeldung in zwei Schritten',
    twoStepOff: select({
      phone:
        'Einschalten kannst du sie im Web. Dieses Handy fragt dann nach dem Code.',
      iPad: 'Einschalten kannst du sie im Web. Dieses iPad fragt dann nach dem Code.',
      tablet:
        'Einschalten kannst du sie im Web. Dieses Tablet fragt dann nach dem Code.',
    }),
    twoStepOn: select({
      phone: 'Ändern kannst du das im Web. Dieses Handy fragt nach dem Code.',
      iPad: 'Ändern kannst du das im Web. Dieses iPad fragt nach dem Code.',
      tablet: 'Ändern kannst du das im Web. Dieses Tablet fragt nach dem Code.',
    }),
    on: 'An',
    off: 'Aus',
    devices: 'Geräte',
    devicesHere: select({
      phone: 'Dieses Handy',
      iPad: 'Dieses iPad',
      tablet: 'Dieses Tablet',
    }),
    devicesPhone: plural({
      one: 'Dieses Handy und {n} weiteres',
      other: 'Dieses Handy und {n} weitere',
    }),
    devicesIpad: plural({
      one: 'Dieses iPad und {n} weiteres',
      other: 'Dieses iPad und {n} weitere',
    }),
    devicesTablet: plural({
      one: 'Dieses Tablet und {n} weiteres',
      other: 'Dieses Tablet und {n} weitere',
    }),
    blocked: 'Blockierte Personen',
    news: 'Neuigkeiten per E-Mail',
    newsOn: 'Wir schreiben dir, wenn etwas Großes erscheint',
    newsOff: 'Du bekommst keine Neuigkeiten mehr per E-Mail',
    boards: 'Meinen Namen öffentlich zeigen',
    boardsSub: 'Ligen, Legend und die Bestenliste',
    boardsOn: 'Dein Name steht auf den öffentlichen Bestenlisten',
    boardsOff:
      'Dein Name steht auf keiner öffentlichen Bestenliste mehr, auch nicht auf früheren Podien',
    boardsNotSaved: 'Das konnte nicht gespeichert werden. Versuch es noch mal.',

    // ── Signing out ──
    signOut: 'Abmelden',
    signOutTitle: 'Abmelden?',
    signOutText: select({
      phone:
        'Was du geübt hast, bleibt auf diesem Handy. Melde dich jederzeit wieder an, um den Verlauf deines Kontos zu sehen.',
      iPad: 'Was du geübt hast, bleibt auf diesem iPad. Melde dich jederzeit wieder an, um den Verlauf deines Kontos zu sehen.',
      tablet:
        'Was du geübt hast, bleibt auf diesem Tablet. Melde dich jederzeit wieder an, um den Verlauf deines Kontos zu sehen.',
    }),
    signOutConfirm: 'Abmelden',
    signedOut: 'Abgemeldet',

    // ── After signing in to an account that already had a history ──
    fillLead: select({
      phone: 'Der Verlauf deines Kontos ist jetzt auf diesem Handy:',
      iPad: 'Der Verlauf deines Kontos ist jetzt auf diesem iPad:',
      tablet: 'Der Verlauf deines Kontos ist jetzt auf diesem Tablet:',
    }),
    fillNone: 'noch keine Runden oder Stimmabdrücke.',
    fillCounts: '{runs} und {voiceprints}.',
    fillRuns: plural({ one: '{n} Runde', other: '{n} Runden' }),
    fillVoiceprints: plural({
      one: '{n} Stimmabdruck',
      other: '{n} Stimmabdrücke',
    }),
    fillTakes: 'Aufnahmen bleiben auf dem Gerät, das sie gespeichert hat.',
    fillFailedTitle:
      'Der Verlauf deines Kontos konnte gerade nicht geladen werden.',
    fillFailedBody: select({
      phone: 'Was dieses Handy gespeichert hat, ist noch hier.',
      iPad: 'Was dieses iPad gespeichert hat, ist noch hier.',
      tablet: 'Was dieses Tablet gespeichert hat, ist noch hier.',
    }),

    // ── The screen that changes the account's name ──
    nameLabel: 'Name',
    nameHint: 'Der Name steht auf Bestenlisten und bei allem, was du teilst.',
    nameEmpty: 'Der Name darf nicht leer sein.',
    saving: 'Wird gespeichert\u00a0…',
    save: 'Speichern',
    nameSaved: 'Name geändert',

    // ── Storage: where each kind of record is kept ──
    // The question over it counts from 1, so the line names no number.
    clearTakes: select({
      phone:
        'Was du löschst, ist nur auf diesem Handy und lässt sich nicht zurückholen. Dein Verlauf und deine Stimmabdrücke bleiben.',
      iPad: 'Was du löschst, ist nur auf diesem iPad und lässt sich nicht zurückholen. Dein Verlauf und deine Stimmabdrücke bleiben.',
      tablet:
        'Was du löschst, ist nur auf diesem Tablet und lässt sich nicht zurückholen. Dein Verlauf und deine Stimmabdrücke bleiben.',
    }),
    clearPrintsAccount: select({
      phone:
        'Die Kopien auf diesem Handy werden gelöscht. Was in deinem Konto gespeichert ist, bleibt.',
      iPad: 'Die Kopien auf diesem iPad werden gelöscht. Was in deinem Konto gespeichert ist, bleibt.',
      tablet:
        'Die Kopien auf diesem Tablet werden gelöscht. Was in deinem Konto gespeichert ist, bleibt.',
    }),
    clearPrintsOnline: select({
      phone:
        'Die Kopien auf diesem Handy werden gelöscht. Was online bei deinem Verlauf gespeichert ist, bleibt.',
      iPad: 'Die Kopien auf diesem iPad werden gelöscht. Was online bei deinem Verlauf gespeichert ist, bleibt.',
      tablet:
        'Die Kopien auf diesem Tablet werden gelöscht. Was online bei deinem Verlauf gespeichert ist, bleibt.',
    }),
    clearPrintsHere: select({
      phone:
        'Was du löschst, ist nur auf diesem Handy und lässt sich nicht zurückholen. Dein Verlauf und deine Aufnahmen bleiben.',
      iPad: 'Was du löschst, ist nur auf diesem iPad und lässt sich nicht zurückholen. Dein Verlauf und deine Aufnahmen bleiben.',
      tablet:
        'Was du löschst, ist nur auf diesem Tablet und lässt sich nicht zurückholen. Dein Verlauf und deine Aufnahmen bleiben.',
    }),
    takesPhone: plural({
      one: '{n} Aufnahme, nur auf diesem Handy',
      other: '{n} Aufnahmen, nur auf diesem Handy',
    }),
    takesIpad: plural({
      one: '{n} Aufnahme, nur auf diesem iPad',
      other: '{n} Aufnahmen, nur auf diesem iPad',
    }),
    takesTablet: plural({
      one: '{n} Aufnahme, nur auf diesem Tablet',
      other: '{n} Aufnahmen, nur auf diesem Tablet',
    }),
  } satisfies Translation<AccountMessages>,
  { sameAsEnglish: ['name', 'nameLabel'] },
)
