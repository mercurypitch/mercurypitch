// ============================================================
// The singer sheet, in German (de-DE): report a singer, or block one
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). A
// singer is `diese Person` here: the words fit everyone.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SingerSheetMessages } from './singer-sheet.messages'

export const MESSAGES = registerCatalog('i18n:singer-sheet.de', {
  // ── The sheet ──
  sheetName: '{name} melden oder blockieren',
  back: 'Zurück',
  close: 'Schließen',

  // ── The first pane: two choices ──
  report: 'Melden',
  reportLine:
    'Sag uns, was nicht stimmt. Wir lesen jede Meldung innerhalb eines Tages.',
  block: 'Blockieren',
  blockLine:
    'Du siehst den Namen und die Beiträge dieser Person nicht mehr, und umgekehrt.',

  // ── The report ──
  reportTitle: '{name} melden',
  reasons: 'Warum meldest du das?',
  reason: select({
    offensive: 'Anstößiger Name oder Text',
    abuse: 'Mobbing oder Belästigung',
    sexual: 'Sexuelle Inhalte',
    spam: 'Spam',
    impersonation: 'Gibt sich als jemand anderes aus',
    other: 'Etwas anderes',
  }),
  noteLabel: 'Sollten wir noch etwas wissen? Optional.',
  noteCount: plural({ one: '{count} von {n}', other: '{count} von {n}' }),
  send: 'Meldung senden',
  sending: 'Wird gesendet\u00a0…',
  tellUsMore: 'Möchtest du uns mehr sagen?',
  contactUs: 'Schreib uns',

  // ── After the report ──
  sentTitle: 'Meldung gesendet',
  sent: 'Danke. Wir lesen jede Meldung innerhalb eines Tages.',
  alreadyTitle: 'Deine Meldung ist schon bei uns',
  already:
    'Deine frühere Meldung dazu ist noch offen, deshalb wurde nichts Neues gesendet. Wir lesen jede Meldung innerhalb eines Tages.',
  done: 'Fertig',

  // ── The block ──
  blockTitle: '{name} blockieren?',
  blockWords:
    'Du siehst den Namen und die Beiträge dieser Person nicht mehr, und umgekehrt. Aufheben kannst du das in den Einstellungen unter „Blockierte Personen“.',
  blockName: '{name} blockieren',
  blocking: 'Wird blockiert\u00a0…',
  cancel: 'Abbrechen',
  blockedTitle: '{name} ist blockiert',

  // ── What went wrong ──
  failedTitle: select({
    report: 'Die Meldung konnte nicht gesendet werden',
    block: '{name} konnte nicht blockiert werden',
  }),
  accountTitle: 'Zum Melden oder Blockieren anmelden',
  account:
    'Das geht nur mit Konto. Melde dich an, erstelle eins oder schreib uns über das Kontaktformular.',
  refusedTitle: 'Melde dich noch mal an',
  refused:
    'Dieses Gerät ist nicht mehr in deinem Konto angemeldet. Melde dich noch mal an, um jemanden zu melden oder zu blockieren.',
  suspendedTitle: 'Dieses Konto ist gesperrt',
  suspended:
    'Mit einem gesperrten Konto kannst du niemanden melden oder blockieren. Wenn du das für einen Irrtum hältst, schreib uns über das Kontaktformular.',
  missing: select({
    report:
      'Was du melden willst, ist nicht mehr da. Vielleicht wurde es schon entfernt.',
    block: 'Diese Person ist nicht mehr bei Mercury Pitch.',
  }),
  self: select({
    report: 'Dich selbst kannst du nicht melden.',
    block: 'Dich selbst kannst du nicht blockieren.',
  }),
  invalid:
    'Ein Teil dieser Meldung konnte nicht gesendet werden. Prüfe die Meldung und versuch es noch mal.',
  busy: select({
    report:
      'Du hast in der letzten Stunde viele Meldungen gesendet. Versuch es später noch mal.',
    block:
      'Du hast in der letzten Stunde viele Personen blockiert oder entblockt. Versuch es später noch mal.',
  }),
  full: 'Mehr Personen kannst du nicht blockieren. Heb zuerst eine Blockierung auf: in den Einstellungen unter „Blockierte Personen“.',
  unreachable:
    'Mercury Pitch antwortet nicht. Prüfe deine Verbindung und versuch es noch mal.',
  server:
    'Mercury Pitch antwortet gerade nicht. Versuch es in einem Moment noch mal.',
  tryAgain: 'Noch mal versuchen',
  signIn: 'Anmelden',
  aboutAccount: 'Geht es um dein Konto?',
} satisfies Translation<SingerSheetMessages>)
