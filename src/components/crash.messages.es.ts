// ============================================================
// The crash screen, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { CrashMessages } from './crash.messages'

export const MESSAGES = registerCatalog(
  'i18n:crash.es',
  {
    name: 'Error en la app',
    title: 'Error en la app',
    line: 'Ha ocurrido un error inesperado y la sesión se ha interrumpido.',

    // ── The button beside the error ──
    copyTip: 'Copiar al portapapeles',
    copy: 'Copiar',
    copied: 'Copiado',
    notCopied: 'No copiado',

    // ── Two small labels ──
    version: 'v',
    time: 'Hora',

    // ── The ways out ──
    showLogs: 'Ver registro',
    hideLogs: 'Ocultar registro',
    reload: 'Reiniciar la app',
    report: 'Avisar del error',
    reset: 'Borrar los datos',
    resetLine:
      'Se borran tus ajustes, melodías e historial de práctica en este dispositivo. Tus canciones de karaoke y tu sesión se quedan.',
    resetCancel: 'Cancelar',

    // ── The log it opens ──
    log: 'Consola de desarrollo',
    logCopyTip: 'Copiar todos los mensajes al portapapeles',
    logCopy: 'Copiar todo',
    logCopied: 'Copiado',
    logNotCopied: 'No copiado',
    logClearTip: 'Descartar todos los mensajes',
    logClear: 'Vaciar',
    logEmpty: 'Todavía no hay nada. Aquí aparecerán los errores y los avisos.',
  } satisfies Translation<CrashMessages>,
  { sameAsEnglish: ['version'] },
)
