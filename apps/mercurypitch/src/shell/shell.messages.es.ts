// ============================================================
// The shell's chrome, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// No tab label may be longer than `Progreso`, which fills its slot on a
// 320 px screen.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ShellMessages } from './shell.messages'

export const MESSAGES = registerCatalog(
  'i18n:shell.es',
  {
    // ── The tab bar ──
    tabs: 'Pestañas',
    rooms: 'Salas',
    sing: 'Canto',
    piano: 'Piano',
    guitar: 'Guitarra',
    earLab: 'Ear Lab',
    progress: 'Progreso',
    more: 'Más',

    // ── The bar at the top ──
    back: 'Atrás',
    roomChip: '{room}. Toca para elegir la sala',
    practiceOptions: 'Opciones de práctica',

    // ── The transport, while a run goes ──
    stop: 'Parar',
    pause: 'Pausar',
    play: 'Reproducir',
    countingIn: 'Cuenta de entrada, tiempo {beat}',
    lockControls: 'Bloquear controles',
    tabsHidden: 'Pestañas ocultas mientras practicas',

    // ── A run left in another room ──
    practice: 'Práctica',
    pillState: '· en pausa',
    pillName: '{room} {state}. En espera y en silencio. Volver a la sala',

    // ── The one question a run asks ──
    keepTitle: '¿Guardar esta toma?',
    keepWhere: select({
      phone: 'Si la guardas, se queda en este teléfono.',
      iPad: 'Si la guardas, se queda en este iPad.',
      tablet: 'Si la guardas, se queda en esta tableta.',
    }),
    discard: 'Descartar',
    keep: 'Guardar',
  } satisfies Translation<ShellMessages>,
  { sameAsEnglish: ['piano', 'earLab'] },
)
