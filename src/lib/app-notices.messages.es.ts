// ============================================================
// The app's notices, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// The banned words keep `desconectado` for a phone without a connection, so a
// microphone that went no longer answers. No browser is named: a phone has
// none in sight.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { AppNoticesMessages } from './app-notices.messages'

export const MESSAGES = registerCatalog('i18n:app-notices.es', {
  // ── The sound and the mic ──
  audioBlocked:
    'El sonido está bloqueado. Toca o haz clic en cualquier sitio para activarlo',
  audioInterrupted:
    'El sonido se ha interrumpido. Toca o haz clic en cualquier sitio para reanudarlo',
  soundStuck: 'El sonido no vuelve. Cierra la app y ábrela otra vez.',
  micLost:
    'El micrófono ya no responde. Quizá se haya desenchufado o lo use otra app.',

  // ── What could not be saved ──
  runNotSaved:
    'Tu ronda se ha puntuado, pero no se ha podido guardar en tu cuenta. Comprueba la conexión y haz otra ronda.',
  bestNotSaved:
    'Tu nueva mejor marca no se ha podido guardar en este dispositivo. Puede que no quede espacio.',
  melodiesFull:
    'No queda espacio: los últimos cambios de tus melodías no se han podido guardar. Libera algo de espacio para conservarlos.',
  melodiesNotSaved:
    'No se han podido guardar los cambios de tus melodías en este dispositivo.',
  songNotSaved:
    'No queda espacio para guardar esta canción. Puedes tocarla ahora, pero ya no estará la próxima vez que abras Mercury Pitch.',
  takeSaving:
    'Espera a que esta toma termine de guardarse en este dispositivo.',

  // ── A song is in ──
  songLoaded: plural({
    one: 'Se ha cargado «{name}» ({n} nota)',
    many: 'Se ha cargado «{name}» ({n} de notas)',
    other: 'Se ha cargado «{name}» ({n} notas)',
  }),
} satisfies Translation<AppNoticesMessages>)
