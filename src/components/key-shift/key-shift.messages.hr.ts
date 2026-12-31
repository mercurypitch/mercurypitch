// ============================================================
// The key a song is sung in, in Croatian (hr-HR): the stepper and Find my key
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). The
// button is quoted whole wherever a line names it. How far the song has moved
// is always a value beside its noun, `Tonalitet −2`, and in words a
// `pomak za −2 polutona`: the number would have no verb to agree with it.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KeyShiftMessages } from './key-shift.messages'

export const MESSAGES = registerCatalog('i18n:key-shift.hr', {
  // ── The stepper ──
  key: 'Tonalitet',
  lower: 'Snizi tonalitet',
  raise: 'Povisi tonalitet',
  toOriginal: 'Vrati izvorni tonalitet',
  atOriginal: 'Tonalitet 0, izvorni',
  fromOriginal: 'Tonalitet {key}, vrati izvorni',
  stretched: 'Preko ±4\u00a0polutona matrica može zvučati neprirodno',
  findMyKey: 'Pronađi moj tonalitet',
  findMyKeyTip: 'Prilagodi pjesmu svom glasu',
  tryKey: 'Probaj {key}',
  tryKeyName: 'Pronađi moj tonalitet: probaj {key}',
  fits: plural({
    one: 'Pomak za {n}\u00a0poluton odgovara tvom glasu',
    few: 'Pomak za {n}\u00a0polutona odgovara tvom glasu',
    other: 'Pomak za {n}\u00a0polutonova odgovara tvom glasu',
  }),
  fitsLower: plural({
    one: 'Pomak za {n}\u00a0poluton odgovara tvom glasu ako pjevaš oktavu niže nego što je zapisano',
    few: 'Pomak za {n}\u00a0polutona odgovara tvom glasu ako pjevaš oktavu niže nego što je zapisano',
    other:
      'Pomak za {n}\u00a0polutonova odgovara tvom glasu ako pjevaš oktavu niže nego što je zapisano',
  }),
  fitsHigher: plural({
    one: 'Pomak za {n}\u00a0poluton odgovara tvom glasu ako pjevaš oktavu više nego što je zapisano',
    few: 'Pomak za {n}\u00a0polutona odgovara tvom glasu ako pjevaš oktavu više nego što je zapisano',
    other:
      'Pomak za {n}\u00a0polutonova odgovara tvom glasu ako pjevaš oktavu više nego što je zapisano',
  }),
  keyName: select({ major: '{note}-\u2060dur', minor: '{note}-\u2060mol' }),
  unavailable: 'Tonalitet se trenutačno ne može\u00a0promijeniti',

  // ── Which is your voice? ──
  voiceTitle: 'Koji je tvoj glas?',
  voiceHint:
    '„Pronađi moj tonalitet” pomiče pjesmu u tvoj raspon. Odaberi glas koji je najbliži\u00a0tvojem.',
  voiceFitsOwn:
    'Izvorni tonalitet pjesme već odgovara tvom glasu. Za drugi tonalitet odaberi drugi\u00a0glas.',
  voiceFits:
    'Tonalitet {key} već odgovara tvom glasu. Za drugi tonalitet odaberi drugi\u00a0glas.',
  backToOriginal: 'Vrati izvorni tonalitet',
  cancel: 'Odustani',

  // ── What Find my key says ──
  finding: 'Najprije se traži melodija. To će potrajati\u00a0trenutak.',
  noMelodyHere:
    '„Pronađi moj tonalitet” treba melodiju pjesme, a ona se na ovom uređaju ne može pronaći. Promijeni tonalitet gumbima\u00a0− i\u00a0+.',
  stillLoading:
    'Pjesma se još učitava. Kad počne svirati, ponovo dodirni „Pronađi moj\u00a0tonalitet”.',
  noMelody:
    'U vokalu nije pronađena melodija, pa pjesma ostaje u svom\u00a0tonalitetu.',
  moved: 'Tonalitet {key} odgovara tvom\u00a0glasu.',
  alreadyOwn: 'Izvorni tonalitet pjesme već odgovara tvom\u00a0glasu.',
  already: 'Tonalitet {key} već odgovara tvom\u00a0glasu.',
  keptOwn:
    'Izvorni tonalitet pjesme odgovara tvom glasu. U međuvremenu je odabran drugi tonalitet, pa ostaje\u00a0taj.',
  kept: 'Tonalitet {key} odgovara tvom glasu. U međuvremenu je odabran drugi tonalitet, pa ostaje\u00a0taj.',
} satisfies Translation<KeyShiftMessages>)
