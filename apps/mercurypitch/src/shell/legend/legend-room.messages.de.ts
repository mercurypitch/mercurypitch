// ============================================================
// The Legend room, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// Legend and Founder are names, with no article and no gender: where a line
// needs a noun for this one Legend, it is `diese Melodie`.
//
// A note that is lit is `getroffen` here. The code counts the melody's notes
// and not the lit ones, so a verb such as `leuchten` would have the wrong
// form beside a single note ("1 von 9 leuchten"), and `nicht getroffen` is
// what a missed one says.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LegendRoomMessages } from './legend-room.messages'

export const MESSAGES = registerCatalog('i18n:legend-room.de', {
  // ── The door, before it has a Legend to show ──
  loading: 'Legend wird geladen',
  failedLead: 'Legend konnte nicht geladen werden.',
  failedRest: 'Prüfe deine Verbindung und versuch es noch mal.',
  tryAgain: 'Noch mal versuchen',
  // As the More sheet's row says it (more.messages.de.ts).
  none: 'Legend ist gerade geschlossen.',

  // ── The Legend that is running ──
  notesOn: plural({ one: '{n} Ton · {note}', other: '{n} Töne · {note}' }),
  notesFromTo: plural({
    one: '{n} Ton · {low} bis {high}',
    other: '{n} Töne · {low} bis {high}',
  }),
  poster: 'Die Melodie: {notes}',
  takesStillCount: 'Geht zu Ende: Versuche zählen noch für kurze Zeit',
  hearLine: 'Melodie anhören',
  stopLine: 'Melodie stoppen',
  hearOriginal: 'Original anhören',
  range: select({
    above:
      'Diese Melodie liegt über deinem Stimmumfang ({voice}), ein Kunststück für eine andere Stimmlage. Sing sie trotzdem, wenn du magst: Gewertet wird sie so, wie sie notiert ist.',
    below:
      'Diese Melodie liegt unter deinem Stimmumfang ({voice}), ein Kunststück für eine andere Stimmlage. Sing sie trotzdem, wenn du magst: Gewertet wird sie so, wie sie notiert ist.',
  }),

  // A tile holds 11 characters, so the singer's own best goes without `dein`.
  asksFor: 'verlangt',
  founderScore: 'Founder',
  yourBest: 'Bestwert',

  sang: plural({
    one: '{n} Person hat das gesungen',
    other: '{n} Personen haben das gesungen',
  }),
  completed: plural({
    one: '{n} hat es geschafft',
    other: '{n} haben es geschafft',
  }),
  counts: '{sang}, {completed}',

  // ── The board ──
  board: 'Bestenliste',
  founder: 'Founder',
  you: 'Du',
  // The switch by its own words, as the Account screen has it.
  notRanked:
    'Dein Bestwert: {best}\u00a0%. Nicht auf der Bestenliste: Schalte im Konto „Meinen Namen öffentlich zeigen“ ein, um dort zu stehen.',
  beatFounder: 'Du hast Founder übertroffen: Dein Bestwert ist {best}\u00a0%',
  bestInTop: plural({
    one: 'Dein Bestwert: {best}\u00a0%, unter den besten {top}\u00a0% von {n} Person',
    other:
      'Dein Bestwert: {best}\u00a0%, unter den besten {top}\u00a0% von {n} Personen',
  }),

  // ── The past Legends ──
  past: 'Frühere Melodien',
  closed: 'Beendet',
  closedOn: 'Beendet am {date}',
  podium: 'Das Podium von „{title}“',
  nameWithheld: 'Name verborgen',

  // ── The two buttons, and what stands over them ──
  singIt: 'Singen',
  signInToSing: 'Zum Singen anmelden',
  practice: 'Üben',
  buttonsNote:
    '„Singen“ trägt einen Versuch in die Bestenliste ein. Beim Üben wird nie etwas erfasst.',
  nowOnBoard:
    'Du bist jetzt bei der Bestenliste dabei. Tippe auf „Singen“, um zu starten.',
  savingLast: 'Dein voriger Versuch wird noch gespeichert',

  // ── The question before a first take for the board ──
  consentTitle: 'Für die Bestenliste singen?',
  consentBody:
    'Ein Versuch für die Bestenliste setzt den Namen deines Kontos und dein Ergebnis auf die öffentliche Bestenliste dieser Legend-Melodie, und nach ihrem Ende bleiben beide auf ihrem Podium. Du kannst „Meinen Namen öffentlich zeigen“ jederzeit auf der Seite „Konto“ wieder ausschalten, dann verbergen auch frühere Podien deinen Namen.',
  consentPractice:
    'Lieber nicht? Sing die Melodie zum Üben: In die Bestenliste wird nichts eingetragen.',
  consentFailed: 'Das konnte nicht gespeichert werden. Versuch es noch mal.',
  // The Account screen's switch, word for word.
  consentYes: 'Meinen Namen öffentlich zeigen',
  consentNo: 'Ohne Wertung üben',
  consentLater: 'Nicht jetzt',

  // ── The take ──
  // The chip has 33 characters drawn, so a take for the board is named by the
  // board alone, beside its opposite, a practice.
  getReady: select({
    ranked: 'Bestenliste · Mach dich bereit',
    practice: 'Übung · Mach dich bereit',
  }),
  rankedLit: plural({
    one: 'Bestenliste · {lit} von {n} getroffen',
    other: 'Bestenliste · {lit} von {n} getroffen',
  }),
  practiceLit: plural({
    one: 'Übung · {lit} von {n} getroffen',
    other: 'Übung · {lit} von {n} getroffen',
  }),
  lit: plural({
    one: '{lit} von {n} getroffen',
    other: '{lit} von {n} getroffen',
  }),
  stage: '{title}: {lit}',
  stageNoTitle: 'Legend: {lit}',
  startsOn:
    'Die Melodie beginnt auf {note}. Sing jeden Ton, wenn die Linie ihn erreicht.',
  singEach: 'Sing jeden Ton, wenn die Linie ihn erreicht.',
  asWritten: 'Alle singen die Töne so, wie sie notiert sind',
  end: 'Beenden und werten',
  stop: 'Stopp',
  micDenied:
    'Das Mikrofon ist für diese App ausgeschaltet. Erlaube es in den Einstellungen und versuch es noch mal.',
  back: 'Zurück zu Legend',

  // ── The result ──
  practiceTake: 'Übung',
  state: select({
    practice: 'Ohne Wertung',
    saving: 'Wird gespeichert',
    posted: 'Eingetragen',
    failed: 'Nicht eingetragen',
  }),
  asks: 'Legend verlangt {target}\u00a0%.',
  asksReached: 'Legend verlangt {target}\u00a0%, und die hast du erreicht.',
  badge: 'Das Abzeichen dafür gehört dir.',
  savingTake: 'Dein Versuch wird gespeichert',
  notSignedIn:
    'Melde dich an, um Ergebnisse bei Legend einzutragen: Dieser Versuch wurde nicht erfasst.',
  notPosted:
    'Dein Ergebnis wurde nicht eingetragen. Sing die Melodie noch mal, sobald du so weit bist.',
  signIn: 'Anmelden',
  practiceStays: 'Was du übst, kommt nicht auf die Bestenliste.',

  take: 'Dein Versuch: {lit}',
  takeMissed: 'Dein Versuch: {lit}, {misses}',
  missedOne: select({
    flat: '{note} nicht getroffen, zu tief gesungen',
    sharp: '{note} nicht getroffen, zu hoch gesungen',
    unsung: '{note} nicht gesungen',
    unsteady: '{note} nicht getroffen, nicht stabil',
  }),
  missedTwo: '{first}, {second}',
  missedMany: plural({
    one: '{n} nicht getroffen: {first}, {second} und noch {more}',
    other: '{n} nicht getroffen: {first}, {second} und noch {more}',
  }),
  missedNote: select({
    flat: '{note} zu tief',
    sharp: '{note} zu hoch',
    unsung: '{note} nicht gesungen',
    unsteady: '{note} nicht stabil',
  }),

  merc: select({
    'beat-founder': 'Der Bestwert von Founder gehört jetzt dir.',
    completed: 'Der Versuch steht auf der Bestenliste.',
    attempted:
      'Auf der Bestenliste. Jeder Versuch ist Übung für den Weg nach oben.',
  }),
} satisfies Translation<LegendRoomMessages>)
