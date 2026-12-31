// ============================================================
// The Field Book's three drills, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// A degree in a sentence brings its noun, because a bare numeral before a
// full stop would read as an ordinal: `To je stupanj ii.`

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WildDrillsMessages } from './wild-drills.messages'

export const MESSAGES = registerCatalog('i18n:ear-wild-drills.hr', {
  measures: '{faculty} · {key}',

  // ── A degree inside a sentence of Home and Bassline ──
  inLine: 'stupanj\u00a0{degree}',

  // ── Home in the Wild: the degree the voice lands on ──
  homeDescription:
    'Tonalitet je iz same pjesme, određen prema njezinom vokalu. Zadaje ga akord, a onda pjesma svira do tona koji vokal izdrži. Imenuj stupanj tog tona, od 1 do\u00a07. Nakon promašaja opet čuješ kraj isječka. Bilježnica ovdje ima svoj rejting, a stupac se zbog njega ne\u00a0pomiče.',
  homePrompt: 'Na kojem se stupnju vokal zadržava?',
  homeAnswer: 'Koji je to stupanj u tonalitetu pjesme?',

  // ── Echo in the Wild: a phrase of the voice, given back in order ──
  echoDescription:
    'Akord zadaje tonalitet pjesme, onda čuješ frazu iz njezinog vokala: tri do šest tonova koje je našla analiza. Ponovi je redom na ljestvici. Tipka 1′ vrijedi isto kao 1, jer se stupnjevi pjesme broje unutar jedne oktave. Nakon promašaja frazu čuješ opet. Bilježnica ovdje ima svoj rejting, a stupac se zbog njega ne\u00a0pomiče.',
  echoPrompt: 'Fraza iz izvornog vokala. Ponovi je redom.',
  echoSingNote:
    'Kad fraza utihne, otpjevaj je ili odsviraj svojim tempom. Svaki ton koji mikrofon čuje upisuje se u tvoj odgovor, a on je gotov kad na trenutak zastaneš ili dodirneš „Gotovo”. Za odgovore preko mikrofona rejting je\u00a0zaseban.',

  // ── Bassline in the Wild: the degree the root moves to ──
  basslineDescription:
    'Akord zadaje tonalitet pjesme, onda čuješ dva njezina akorda, a ako pjesma ima zasebnu traku basa, samo bas. Prvi temeljni ton je imenovan; odaberi stupanj na koji se pomaknuo. Nakon promašaja opet čuješ oba akorda. Bilježnica ovdje ima svoj rejting, a stupac se zbog njega ne\u00a0pomiče.',
  basslinePrompt: 'Temeljni ton se pomiče. Na koji stupanj?',
  basslineAnswer:
    'Prvi temeljni ton je\u00a0{numeral}, a na kojem je stupnju\u00a0drugi?',
} satisfies Translation<WildDrillsMessages>)
