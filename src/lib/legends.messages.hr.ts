// ============================================================
// The Legends, their titles and their lines, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). A
// title says what is sung, with a comma where the English has a colon: the
// Legend room and Progress set a colon beside it. A piece has the title
// Croatia knows it by, behind a noun that takes the case.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LegendsMessages } from './legends.messages'

export const MESSAGES = registerCatalog('i18n:legends.hr', {
  // ── The queue ──
  'Hold the Night': 'Tiha noć, dugi\u00a0E',
  'Hold the Night: line':
    'Prvi redak Gruberove pjesme „Tiha noć” (1818.). Mali zaokret od\u00a0G do\u00a0A i\u00a0natrag, zatim dugi\u00a0E. Drži taj\u00a0E stabilno dok se stišava i\u00a0pazi da ton ne\u00a0padne.',
  // Burns Night is no evening of Croatia's: the line says whose it is.
  'Old Acquaintance': 'Stara poznanstva',
  'Old Acquaintance: line':
    'Škotska 25.\u00a0siječnja slavi svog pjesnika Roberta Burnsa, a\u00a0večer završava pjesmom „Auld Lang Syne”. Skoči za kvartu gore na „auld”, drži\u00a0F kroz „acquain-\u2060”, na „-\u2060tance” popni se do\u00a0A, a\u00a0onda neka se glas njiše između G i\u00a0F sve do „forgot”.',
  'The Rebel Bird': 'Buntovna ptica',
  'The Rebel Bird: line':
    'Habanera iz opere „Carmen” (Bizet, 1875.) na riječima „L’amour est un oiseau rebelle” spušta se u\u00a0polutonovima od\u00a0D do\u00a0A. Otpjevaj svaki poluton zasebno, bez klizanja s\u00a0jednog na drugi. Ovdje je zapisana oktavu niže nego u\u00a0izvornim notama, pa je većina glasova može\u00a0otpjevati.',
  'The Pipes Are Calling': 'Zov gajdi',
  'The Pipes Are Calling: line':
    '„Danny Boy” na melodiju „Londonderry Air”, baš na vrijeme za Dan svetog Patrika. Na drugom „the pipes” fraza se penje do\u00a0B, a\u00a0onda pada za oktavu, do „calling”. Neka najviši ton bude pun, a\u00a0najniži\u00a0stabilan.',

  // ── The rotation before it ──
  'The Impossible Note: Vincerò': 'Vincerò, nemogući\u00a0ton',
  'The Impossible Note: Vincerò: line':
    'Drži Puccinijev blistavi\u00a0B4 na riječi „Vincerò”: zbog tog tona tenori pune dvorane. Prati uspon melodije i\u00a0uhvati taj ton\u00a0čisto.',
  'The Long Calm': 'Ave Maria, u\u00a0jednom\u00a0dahu',
  'The Long Calm: line':
    'Schubertova „Ave Maria” počinje gotovo nepomično. Penji se po susjednim tonovima i\u00a0drži najviši stabilno: jedan dah, jedna neprekinuta\u00a0fraza.',
  'The Full Sweep': 'Od dna do vrha i\u00a0natrag',
  'The Full Sweep: line':
    'Popni se za oktavu i\u00a0vrati se, sve na jednom samoglasniku. Luk pjesme „Amazing Grace” traži isti, ujednačen zvuk na dnu i\u00a0na\u00a0vrhu.',
  'The Run': 'Greensleeves, ton\u00a0po\u00a0ton',
  'The Run: line':
    'Silazna fraza iz pjesme „Greensleeves”, po susjednim tonovima, otpjevana kao jedna povezana cjelina. Svaki ton uhvati odmah, bez klizanja s\u00a0jednog na\u00a0drugi.',
  // The deep water a Croatian is thrown into is English's deep end.
  'The Deep End': 'Duboka voda',
  'The Deep End: line':
    'Silazna fraza iz pjesme „Swing Low”, sve do dugog tona\u00a0G3. Neka ton ostane živ dok se spuštaš: tiho može, s\u00a0puno zraka\u00a0ne.',

  // ── Two that no script holds, and that come back on the dev server ──
  'Danny Boy: The Soaring Line': 'Danny Boy, do\u00a0samog\u00a0vrha',
  'Danny Boy: The Soaring Line: line':
    'Uz „Londonderry Air” popni se do samog vrha: ovdje sve nosi dah, kakav god bio tvoj\u00a0raspon.',
  'Amazing Grace: Pure Control': 'Amazing Grace, bez\u00a0žurbe',
  // Without the English's "any key that suits your voice": a Legend is sung
  // at the pitch it is written at (legend-take.ts).
  'Amazing Grace: Pure Control: line':
    'Ova melodija najviše oprašta: otpjevaj prvi redak glatko i\u00a0stabilno.',
} satisfies Translation<LegendsMessages>)
