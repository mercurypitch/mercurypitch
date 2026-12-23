// ============================================================
// The Microphone screen, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md). The
// Room noise row has 86 px here, so it says `Ruido`; its own screen says
// `Ruido ambiente`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { MicrophoneMessages } from './microphone.messages'

export const MESSAGES = registerCatalog(
  'i18n:microphone.es',
  {
    // ── The input card ──
    input: 'Entrada',
    microphone: 'Micrófono',
    inUse: 'En uso',
    closedIdle: 'Solo se abre mientras compruebas el nivel',
    closedOpening: 'Abriendo…',
    closedUnavailable: 'No se ha podido abrir ahora mismo',
    mono: 'mono',
    stereo: 'estéreo',
    accessAllowed: 'acceso permitido',

    // ── The level check ──
    levelCheck: 'Comprobación de nivel',
    closedAsk: 'El micrófono solo se abre mientras lo compruebas.',
    closedAskUnavailable: 'No se ha podido abrir el micrófono ahora mismo.',
    checkLevel: 'Comprobar el nivel',
    tryAgain: 'Reintentar',
    sayAtSingingVolume: 'Di algo al volumen con el que cantas.',
    peak: 'Pico {db}\u00a0dB',
    peakBelow: 'Por debajo de {db}\u00a0dB',
    peakLabel: plural({
      one: 'Nivel de entrada, con un pico de {n} decibelio',
      many: 'Nivel de entrada, con un pico de {n} de decibelios',
      other: 'Nivel de entrada, con un pico de {n} decibelios',
    }),
    peakLabelMinus: plural({
      one: 'Nivel de entrada, con un pico de menos {n} decibelio',
      many: 'Nivel de entrada, con un pico de menos {n} de decibelios',
      other: 'Nivel de entrada, con un pico de menos {n} decibelios',
    }),
    peakLabelBelow: plural({
      one: 'Nivel de entrada, por debajo de menos {n} decibelio',
      many: 'Nivel de entrada, por debajo de menos {n} de decibelios',
      other: 'Nivel de entrada, por debajo de menos {n} decibelios',
    }),

    // ── The latency ──
    latency: 'Latencia',
    notMeasured: 'Sin medir',
    measured: 'Medida el {day}',
    notYetMeasuredOn: 'Sin medir aún por {route}',
    measureFor: 'Medir la latencia para {route}',
    measure: 'Medir la latencia',
    measureAgain: 'Medir otra vez la latencia',
    sheet: 'Latencia del micrófono',
    latencyIntro: select({
      phone:
        'Tu teléfono tarda un momento en reproducir un sonido y otro en oírlo. Por ese desfase, una nota que cantas llega tarde respecto a la melodía. Esto reproduce unos cuantos clics por el altavoz, espera a oírlos y mide el desfase.',
      iPad: 'Tu iPad tarda un momento en reproducir un sonido y otro en oírlo. Por ese desfase, una nota que cantas llega tarde respecto a la melodía. Esto reproduce unos cuantos clics por el altavoz, espera a oírlos y mide el desfase.',
      tablet:
        'Tu tableta tarda un momento en reproducir un sonido y otro en oírlo. Por ese desfase, una nota que cantas llega tarde respecto a la melodía. Esto reproduce unos cuantos clics por el altavoz, espera a oírlos y mide el desfase.',
    }),

    // ── The room ──
    roomNoise: 'Ruido',
    autoCalibrate: 'Autocalibrar la sensibilidad',
    autoCalibrateLine: 'La app escucha un segundo y elige el ajuste de ruido',
    run: 'Empezar',

    // ── Refused ──
    refusedLead: 'El acceso al micrófono está desactivado.',
    refusedRest:
      'Mercury Pitch no puede oírte hasta que lo permitas en la app Ajustes.',
    openSettings: 'Abrir Ajustes',
    notAvailable: 'No disponible',
  } satisfies Translation<MicrophoneMessages>,
  { sameAsEnglish: ['mono'] },
)
