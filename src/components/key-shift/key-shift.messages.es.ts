// ============================================================
// The key a song is sung in, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// Find my key is `Buscar mi tonalidad`, in quotes in a sentence, and a key
// that suits the voice `encaja con tu voz`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KeyShiftMessages } from './key-shift.messages'

export const MESSAGES = registerCatalog('i18n:key-shift.es', {
  // ── The stepper ──
  key: 'Tonalidad',
  lower: 'Bajar la tonalidad',
  raise: 'Subir la tonalidad',
  toOriginal: 'Volver a la tonalidad original',
  atOriginal: 'Tonalidad 0, la original',
  fromOriginal: 'Tonalidad {key}, volver a la original',
  stretched: 'A más de ±4 semitonos, el acompañamiento puede sonar artificial',
  findMyKey: 'Buscar mi tonalidad',
  findMyKeyTip: 'Adaptar la canción a tu voz',
  tryKey: 'Probar {key}',
  tryKeyName: 'Buscar mi tonalidad: probar {key}',
  fits: plural({
    one: '{n} semitono: encaja con tu voz',
    many: '{n} de semitonos: encaja con tu voz',
    other: '{n} semitonos: encaja con tu voz',
  }),
  fitsLower: plural({
    one: '{n} semitono: encaja con tu voz, una octava por debajo de lo escrito',
    many: '{n} de semitonos: encaja con tu voz, una octava por debajo de lo escrito',
    other:
      '{n} semitonos: encaja con tu voz, una octava por debajo de lo escrito',
  }),
  fitsHigher: plural({
    one: '{n} semitono: encaja con tu voz, una octava por encima de lo escrito',
    many: '{n} de semitonos: encaja con tu voz, una octava por encima de lo escrito',
    other:
      '{n} semitonos: encaja con tu voz, una octava por encima de lo escrito',
  }),
  keyName: select({ major: '{note} mayor', minor: '{note} menor' }),
  unavailable: 'Ahora mismo no se puede cambiar la tonalidad',

  // ── Which is your voice? ──
  voiceTitle: '¿Cuál es tu voz?',
  voiceHint:
    '«Buscar mi tonalidad» lleva la canción a tu rango. Elige la voz más parecida a la tuya.',
  voiceFitsOwn:
    'La tonalidad de la canción ya encaja con tu voz. Elige otra voz para probar una tonalidad distinta.',
  voiceFits:
    'La tonalidad {key} ya encaja con tu voz. Elige otra voz para probar una tonalidad distinta.',
  backToOriginal: 'Restablecer tonalidad',
  cancel: 'Cancelar',

  // ── What Find my key says ──
  finding: 'Primero se busca la melodía. Es un momento.',
  noMelodyHere:
    'En este dispositivo no se puede encontrar la melodía de la canción, y «Buscar mi tonalidad» la necesita. Ajusta la tonalidad con − y +.',
  stillLoading:
    'La canción aún se está cargando. Cuando suene, vuelve a tocar «Buscar mi tonalidad».',
  noMelody:
    'No se ha encontrado ninguna melodía en la voz, así que la canción conserva su tonalidad.',
  moved: 'La tonalidad {key} encaja con tu voz.',
  alreadyOwn: 'La tonalidad de la canción ya encaja con tu voz.',
  already: 'La tonalidad {key} ya encaja con tu voz.',
  keptOwn:
    'La tonalidad de la canción encaja con tu voz. Mientras tanto has cambiado la tonalidad, así que se queda donde la has puesto.',
  kept: 'La tonalidad {key} encaja con tu voz. Mientras tanto has cambiado la tonalidad, así que se queda donde la has puesto.',
} satisfies Translation<KeyShiftMessages>)
