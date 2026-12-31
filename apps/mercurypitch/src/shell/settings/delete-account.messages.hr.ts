// ============================================================
// Deleting the account, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// `Prijava s Appleom` is Apple's own name for it, `krediti` are always
// beside the songs they buy, and the question asks with its button's verb.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { DeleteAccountMessages } from './delete-account.messages'

export const MESSAGES = registerCatalog('i18n:delete-account.hr', {
  lead: 'Brisanje se ne može poništiti. Evo što se pritom\u00a0događa.',
  goesTitle: 'Što se briše',
  goesAccount: 'Tvoj račun i svi načini prijave',
  goesGuest: select({
    phone: 'Račun spremljen na internetu za\u00a0ovaj\u00a0telefon',
    iPad: 'Račun spremljen na internetu za\u00a0ovaj\u00a0iPad',
    tablet: 'Račun spremljen na internetu za\u00a0ovaj\u00a0tablet',
  }),
  goesHistory: 'Povijest i otisci glasa spremljeni na\u00a0tom\u00a0računu',
  goesBoards:
    'Rezultati na tablicama i\u00a0svi neiskorišteni krediti za\u00a0pjesme',
  appleLabel:
    '„Prijava s Appleom” više neće raditi u\u00a0aplikaciji Mercury\u00a0Pitch',
  appleSub: 'Zatražit ćemo da Apple ukloni tu\u00a0vezu.',
  staysTitle: select({
    phone: 'Što ostaje na ovom\u00a0telefonu',
    iPad: 'Što ostaje na ovom\u00a0iPadu',
    tablet: 'Što ostaje na ovom\u00a0tabletu',
  }),
  staysLabel: 'Snimke i rezultati spremljeni ovdje',
  staysSub: select({
    phone: 'Ostaju, uz novi identifikator za\u00a0ovaj\u00a0telefon.',
    iPad: 'Ostaju, uz novi identifikator za\u00a0ovaj\u00a0iPad.',
    tablet: 'Ostaju, uz novi identifikator za\u00a0ovaj\u00a0tablet.',
  }),
  elsewhere:
    'Aplikacija nije pri ruci? Prijavi se na mercurypitch.com: isti gumb je i\u00a0tamo, u\u00a0postavkama.',
  button: 'Izbriši račun',
  deleting: 'Brisanje…',
  failed: 'Račun nije izbrisan',
  questionTitle: 'Izbrisati račun?',
  questionText:
    'Ovo se ne može poništiti. Izbrisat će se tvoj račun i povijest spremljena na\u00a0njemu.',
  questionConfirm: 'Izbriši',
  deleted: select({
    phone: 'Račun je izbrisan. Tvoji rezultati ostaju na ovom\u00a0telefonu.',
    iPad: 'Račun je izbrisan. Tvoji rezultati ostaju na ovom\u00a0iPadu.',
    tablet: 'Račun je izbrisan. Tvoji rezultati ostaju na ovom\u00a0tabletu.',
  }),
} satisfies Translation<DeleteAccountMessages>)
