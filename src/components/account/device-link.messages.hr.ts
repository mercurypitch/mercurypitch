// ============================================================
// Another device asks to sign in, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). The
// other device's name opens its sentence, as the subject of a present, and
// the next one names it again: `on` could be either device.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { DeviceLinkMessages } from './device-link.messages'

export const MESSAGES = registerCatalog('i18n:device-link.hr', {
  title: 'Odobriti prijavu na drugom\u00a0uređaju?',
  closeName: 'Zatvori',
  checking: 'Provjera zahtjeva…',
  asking:
    '{device} traži prijavu na tvoj račun. Taj uređaj imat će pristup tvojoj zbirci, napretku i kreditima za\u00a0pjesme.',
  aDevice: 'Drugi uređaj',
  warn: 'Odobri prijavu samo ako je uređaj tvoj i\u00a0ako zahtjev šalješ ti, sa zaslona koji upravo sad vidiš pred\u00a0sobom.',
  cancel: 'Odustani',
  approve: 'Odobri',
  approving: 'Odobravanje…',
  approved:
    'Prijava je odobrena. Drugi uređaj se upravo prijavljuje. Ovo možeš\u00a0zatvoriti.',
  done: 'Gotovo',
  signInFirst: 'Prvo se prijavi na ovom uređaju pa odobri\u00a0zahtjev.',
  signIn: 'Prijavi se',
  used: 'Taj kod je već iskorišten. Zatraži novi na drugom\u00a0uređaju.',
  expired: 'Taj kod je istekao. Zatraži novi na drugom\u00a0uređaju.',
  close: 'Zatvori',
  offline: 'Mercury Pitch ne odgovara. Provjeri vezu i pokušaj\u00a0ponovo.',
} satisfies Translation<DeviceLinkMessages>)
