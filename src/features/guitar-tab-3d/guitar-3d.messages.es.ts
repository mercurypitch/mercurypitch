// ============================================================
// The Guitar's 3D view, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// The grades and a note's timing are the falling notes' own words.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { Guitar3DMessages } from './guitar-3d.messages'

export const MESSAGES = registerCatalog(
  'i18n:guitar-3d.es',
  {
    // ── What a screen reader says of the view ──
    viewName: 'Controles de la vista 3D',
    viewKind: 'vista interactiva de la canción',
    viewKeys:
      'Usa las flechas para girar la vista, Mayús y las flechas para desplazarla, la tecla más para acercarla, la tecla menos para alejarla, y R, cero o Inicio para restablecerla.',
    canvasName: 'Mástil interactivo de la tablatura',
    canvasText:
      'Un mástil de guitarra interactivo, con notas que se acercan a la línea donde se tocan.',

    // ── The dial in the corner ──
    drag: select({
      rotate: 'Arrastra para girar',
      pan: 'Arrastra para desplazar',
    }),
    alongAxis: 'Ver a lo largo del eje {axis}',
    pan: 'Desplazar (arrastra la esfera para mover la vista)',
    resetView: 'Restablecer la vista',

    // ── The bar: what it says of the song ──
    moveBarHow:
      'Arrastra para moverla (arriba o abajo) · toca para cambiarla de lado',
    untitled: 'Tablatura sin título',
    bar: 'Compás',
    shift: 'Tono',
    score: 'Puntos',
    combo: 'Combo',
    you: 'Tú',
    semitones: plural({
      one: '{n}\u00a0st',
      many: '{n}\u00a0st',
      other: '{n}\u00a0st',
    }),

    // ── The bar: its numbers ──
    speed: 'Velocidad',
    transpose: 'Transportar',
    down: 'Bajar',
    up: 'Subir',
    octaveDown: 'Bajar una octava',
    octaveUp: 'Subir una octava',

    // ── The bar: its switches ──
    names: 'Nombres',
    neck: 'Mástil',
    axes: 'Ejes',
    loop: 'Bucle',
    mic: 'Micrófono',
    midi: 'MIDI',
    signal: 'Señal',

    // ── The panel of the loop ──
    toPlayhead: 'Fijar en el punto actual',
    ramp: 'Acelerar',
    from: 'Desde',
    step: 'Paso',
    startLoop: 'Empezar el bucle',
    exitLoop: 'Salir del bucle',

    // ── The card with the score of a finished run ──
    runName: 'Puntuación de la sesión',
    grade: select({
      perfect: '¡Nota perfecta!',
      excellent: '¡Excelente!',
      good: '¡Bien!',
      okay: '¡No está mal!',
      practice: '¡Sigue practicando!',
    }),
    facts: plural({
      one: '{n} nota · Combo máximo: {combo}',
      many: '{n} de notas · Combo máximo: {combo}',
      other: '{n} notas · Combo máximo: {combo}',
    }),
    playAgain: 'Tocar otra vez',
    dismiss: 'Cerrar',

    // ── The monitor of the input ──
    monitorName: 'Monitor de la señal de entrada',
    monitor: 'Monitor de entrada',
    inputMode: select({ keyboard: 'teclado', mic: 'micrófono', midi: 'midi' }),
    target: 'Objetivo',
    match: 'Coincide',
    matches: select({ yes: 'sí', no: 'no' }),
    last: 'Última nota',
    timing: select({
      perfect: 'perfecto',
      great: 'muy bien',
      good: 'bien',
      miss: 'fallo',
    }),

    // ── Beside a note on the canvas: how far its string is bent ──
    // These are signs of tablature, and a tablature prints the same ones in
    // Spain.
    fullBend: 'full',
    bend: select({
      pre: 'pre {amount}',
      release: 'rel {amount}',
      hold: 'hold {amount}',
    }),
  } satisfies Translation<Guitar3DMessages>,
  {
    sameAsEnglish: ['combo', 'midi', 'fullBend', 'bend'],
  },
)
