// ============================================================
// The device's own screen, in Spanish (es-ES): a readout to send us
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ThisPhoneMessages } from './this-phone.messages'

export const MESSAGES = registerCatalog(
  'i18n:this-phone.es',
  {
    // ── The rows ──
    model: 'Modelo',
    system: 'Sistema',
    app: 'App',
    graphics: 'Gráficos',
    audio: 'Audio',
    audioSession: 'Sesión de audio',
    microphone: 'Micrófono',

    // ── The values the app writes ──
    notAvailable: 'No disponible',
    graphicsHigh: 'Altos',
    graphicsBalanced: 'Equilibrados',
    graphicsLow: 'Bajos',
    audioFirstSound: 'Con el primer sonido',
    sessionAuto: 'Automática',
    sessionPlayback: 'Reproducción',
    sessionPlayAndRecord: 'Reproducir y grabar',
    sessionAmbient: 'Ambiente',
    sessionTransient: 'Transitoria',
    sessionTransientSolo: 'Transitoria exclusiva',
    microphoneOff: 'Desactivado',
    microphoneAllowed: 'Permitido',
    microphoneNotAsked: 'Sin preguntar aún',

    // ── Copy details ──
    copyDetails: 'Copiar los datos',
    copied: 'Copiados',
    pasteLine: 'Pégalos en un mensaje para nosotros cuando algo no funcione.',
  } satisfies Translation<ThisPhoneMessages>,
  { sameAsEnglish: ['app', 'audio'] },
)
