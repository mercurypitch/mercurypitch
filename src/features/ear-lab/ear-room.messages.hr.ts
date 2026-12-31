// ============================================================
// The Ear Lab room's settings, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// How much of the room shows has the Sing room's words
// (src/features/sing-room/sing-room.messages.hr.ts): the steps agree with
// `vidljivost`. The three clicks agree with `klik`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { EarRoomMessages } from './ear-room.messages'

export const MESSAGES = registerCatalog('i18n:ear-room.hr', {
  // ── The panel's head ──
  roomKicker: 'Soba',
  roomTitle: 'Odaberi sobu',
  close: 'Zatvori',
  roomNote:
    'Soba je samo slika: nikad ne mijenja ni zvuk ni očitanje, a tvoj odabir ostaje na ovom\u00a0uređaju.',

  // ── How much of the room shows ──
  glassName: 'Vidljivost pozadine',
  glassTitle: 'Koliko se sobe vidi',
  glass: select({
    focused: 'Prigušena',
    soft: 'Blaga',
    clear: 'Jasna',
    open: 'Puna',
  }),
  glassValue: '{stop}, vidljivost pozadine {percent}',

  // ── How loud the drills play ──
  volumeName: 'Glasnoća vježbi',
  volumeTitle: 'Koliko glasno čuješ vježbe, povrh glasnoće aplikacije',

  // ── The pace between trials ──
  pace: 'Između pitanja',
  holdName: 'Pauza nakon rješenja',
  holdTitle: 'Koliko dugo rješenje ostaje prije sljedećeg pitanja',
  paceNote:
    'Kad je „Automatski dalje” uključeno, sljedeće pitanje stiže nakon pauze. Kad je isključeno, svaka vježba čeka na rješenju dok ne dodirneš „Dalje”. To je isti prekidač kao u traci svake\u00a0vježbe.',

  // ── The click The Grid plays ──
  gridClick: 'Klik u vježbi „Rešetka”',
  click: select({ wood: 'Drveni', tick: 'Oštri', soft: 'Meki' }),
  clickNote: select({
    wood: 'zaobljen zvuk drveta, ugodan uz\u00a0slušalice',
    tick: 'svijetao i\u00a0kratak',
    soft: 'dubok i\u00a0nježan',
  }),
  clicksNote:
    'Glasnoća vježbi vrijedi za svaki ton na radnom stolu i za klikove u vježbi „Rešetka”, povrh glasnoće aplikacije. Kad odabereš klik, čuješ ga\u00a0jednom.',

  // ── Why there is no percent here ──
  rulersScore:
    'Vježbe koje ti se prilagođavaju uvijek te drže na oko 75\u00a0% točnih odgovora, pa takav rezultat nikad ne bi pokazao napredak. Zato Ear Lab mjeri pragove u pravim jedinicama (centi, milisekunde), koji s vježbanjem padaju, i rejtinge na pitanjima stalne težine, koji s vježbanjem rastu. Rejting je broj koji se mijenja s tvojim odgovorima, kao rejting u\u00a0šahu.',
  rulersSeal:
    'Kalibracija te mjeri iznova, uvijek istim, zapečaćenim postupkom. Crte na stupcu su zaslužene, a ne procijenjene; vježbanje ostavlja samo bljeđu crtu iznad\u00a0njih.',
} satisfies Translation<EarRoomMessages>)
