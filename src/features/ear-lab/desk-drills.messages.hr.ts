// ============================================================
// Color, Weight and Critique, the desk's three drills, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// A band has its frequency behind it (`pojas na 250 Hz`), and a render is a
// `miks`, masculine as the pads are: `Prvi`, `Drugi`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { DeskDrillsMessages } from './desk-drills.messages'

export const MESSAGES = registerCatalog('i18n:ear-desk-drills.hr', {
  // ── On each drill's "?" sheet ──
  measures: '{faculty} · mikseta',

  // ── Color: which band was boosted? ──
  colorDescription:
    'Isječak miksa u kojem je pojačan jedan pojas frekvencija, širok jednu oktavu (šest pojaseva, od 125\u00a0Hz do 4\u00a0kHz). Imenuj pojas. Pojačanje se smanjuje dok su odgovori točni, a raste nakon promašaja; očitanje je najmanje pojačanje koje još prepoznaješ. Samo za vježbu: mikseta ima svoja očitanja, a stupac se zbog njih ne\u00a0pomiče.',
  colorPrompt: 'Jedan pojas je pojačan. Koji?',
  colorQuestion: 'Koji je pojas pojačan?',
  colorPadsName: 'Koji pojas?',
  colorCaption: 'Pojačanje',
  colorRight: 'Točno. Pojas na\u00a0{band}, pojačan za\u00a0{level}.',
  colorWrong: 'To je pojas na\u00a0{band}, pojačan za\u00a0{level}.',
  colorWidens: 'Pojačanje raste.',
  colorTold: '{band} ({word})',
  colorLift: '+{level} · {word}',

  // ── Weight: which render was heavier? ──
  weightDescription:
    'Isti isječak miksa dvaput, jednako glasno; u jednom su pojačani basovi, sve ispod 120\u00a0Hz. Odaberi onaj s više basova. Pojačanje se smanjuje dok su odgovori točni, a raste nakon promašaja; očitanje je najmanje pojačanje koje još čuješ. Samo za vježbu: mikseta ima svoja očitanja, a stupac se zbog njih ne\u00a0pomiče.',
  weightPrompt: 'Dva miksa. Koji ima više basova?',
  weightQuestion: 'U kojem je miksu više basova?',
  weightPadsName: 'Koji ima više basova?',
  weightPad: select({ first: 'Prvi', second: 'Drugi' }),
  weightStrip: select({ first: 'Prvi', second: 'Drugi' }),
  weightCaption: 'Pojačanje',
  weightRight: select({
    first: 'Točno. Prvi ima više basova: +{level} ispod\u00a0120\u00a0Hz.',
    second: 'Točno. Drugi ima više basova: +{level} ispod\u00a0120\u00a0Hz.',
  }),
  weightWrong: select({
    first: 'Prvi ima više basova: +{level} ispod\u00a0120\u00a0Hz.',
    second: 'Drugi ima više basova: +{level} ispod\u00a0120\u00a0Hz.',
  }),
  weightWidens: 'Pojačanje raste.',
  weightTold: select({
    first: 'Prvi (pojačani basovi)',
    second: 'Drugi (pojačani basovi)',
  }),

  // ── Critique: what is wrong with the mix? ──
  critiqueDescription:
    'Isječak miksa s jednom greškom: mutan zvuk oko 250\u00a0Hz, zvuk kao iz kutije oko 500\u00a0Hz, oštar zvuk na 3\u00a0kHz, previše sibilanata iznad 8\u00a0kHz, pumpanje kompresora ili uzak miks. Imenuj grešku. Nakon promašaja isječak čuješ opet. Mikseta ovdje ima svoj rejting, a stupac se zbog njega ne\u00a0pomiče.',
  critiquePrompt: 'Ovaj miks ima jednu grešku. Koju?',
  critiqueQuestion: 'Imenuj grešku.',
} satisfies Translation<DeskDrillsMessages>)
