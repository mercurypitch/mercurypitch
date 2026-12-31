// ============================================================
// The Guitar room's 3D view, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). The
// marks of a bent string (full, pre, rel, hold) stand as in English, which is
// how tablature is printed in Croatia. The grades and the card's line are
// run-score.messages.hr.ts's.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { Guitar3DMessages } from './guitar-3d.messages'

export const MESSAGES = registerCatalog(
  'i18n:guitar-3d.hr',
  {
    // ── What a screen reader says of the view ──
    viewName: 'Kontrole 3D prikaza',
    viewKind: 'interaktivni prikaz skladbe',
    viewKeys:
      'Strelice okreću prikaz, uz tipku Shift ga pomiču, plus i minus ga povećavaju i smanjuju, a R, nula i Home vraćaju početni prikaz.',
    canvasName: 'Interaktivna hvataljka s tabulaturom',
    canvasText:
      'Interaktivna hvataljka gitare i note koje se približavaju crti na kojoj se sviraju.',

    // ── The dial in the corner, all of it names and tips ──
    drag: select({
      rotate: 'Povuci za okretanje',
      pan: 'Povuci za pomicanje',
    }),
    alongAxis: 'Pogled duž osi {axis}',
    pan: 'Pomicanje prikaza (povuci kotačić)',
    resetView: 'Vrati početni prikaz',

    // ── The bar: what it says of the song ──
    moveBarHow: 'Povuci za pomicanje · dodirni za vrh ili dno prikaza',
    untitled: 'Tabulatura bez naslova',
    bar: 'Takt',
    shift: 'Polutoni',
    score: 'Bodovi',
    combo: 'Combo',
    you: 'Ti',
    // The bare figure: `shift` names the unit beside it, and Croatian has no
    // short word for a semitone.
    semitones: plural({ one: '{n}', few: '{n}', other: '{n}' }),

    // ── The bar: its numbers, each a label in small capitals with buttons ──
    speed: 'Brzina',
    transpose: 'Transponiraj',
    down: 'Smanji',
    up: 'Povećaj',
    octaveDown: 'Oktava dolje',
    octaveUp: 'Oktava gore',

    // ── The bar: its switches, a symbol and one short word each ──
    names: 'Imena',
    neck: 'Vrat',
    axes: 'Osi',
    loop: 'Petlja',
    mic: 'Mikrofon',
    midi: 'MIDI',
    signal: 'Signal',

    // ── The panel of the loop ──
    toPlayhead: 'Postavi na pokazivač reprodukcije',
    ramp: 'Ubrzavanje',
    from: 'Od',
    step: 'Korak',
    startLoop: 'Pokreni petlju',
    exitLoop: 'Izađi iz petlje',

    // ── The card with the score of a finished run ──
    runName: 'Rezultat kruga',
    grade: select({
      perfect: 'Savršeno!',
      excellent: 'Izvrsno!',
      good: 'Dobro!',
      okay: 'Nije loše!',
      practice: 'Vježbaj dalje!',
    }),
    facts: plural({
      one: '{n}\u00a0nota · Najveći combo: ×{combo}',
      few: '{n}\u00a0note · Najveći combo: ×{combo}',
      other: '{n}\u00a0nota · Najveći combo: ×{combo}',
    }),
    playAgain: 'Ponovi krug',
    dismiss: 'Zatvori',

    // ── The monitor of the input ──
    monitorName: 'Prikaz ulaznog signala',
    monitor: 'Ulazni signal',
    // The first is the computer's: a piano's would be `klavijatura`.
    inputMode: select({
      keyboard: 'tipkovnica',
      mic: 'mikrofon',
      midi: 'MIDI',
    }),
    target: 'Cilj',
    match: 'Podudara se',
    matches: select({ yes: 'da', no: 'ne' }),
    last: 'Zadnja nota',
    // Of the hit, not of the note: `savršeno`, where the note is feminine.
    timing: select({
      perfect: 'savršeno',
      great: 'izvrsno',
      good: 'dobro',
      miss: 'promašaj',
    }),

    // ── Beside a note on the canvas: how far its string is bent ──
    fullBend: 'full',
    bend: select({
      pre: 'pre {amount}',
      release: 'rel {amount}',
      hold: 'hold {amount}',
    }),
  } satisfies Translation<Guitar3DMessages>,
  { sameAsEnglish: ['combo', 'midi', 'signal', 'fullBend', 'bend'] },
)
