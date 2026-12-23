// ============================================================
// First note's songs, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The English "read" (to listen through a song for its entries) is
// `analizar`: `leer una canción` is to read its score.
//
// A percent sign follows its number after a no-break space.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { FirstNoteSongsMessages } from './first-note-songs.messages'

export const MESSAGES = registerCatalog('i18n:first-note-songs.es', {
  // ── The three choices, by name, on the pill and in the sheet ──
  examples: 'Los ejemplos',
  yours: 'Tus canciones',
  mix: 'Una mezcla',
  examplesLine: plural({
    one: '{n} canción que viene con la app',
    many: '{n} de canciones que vienen con la app',
    other: '{n} canciones que vienen con la app',
  }),
  mixLine: 'Los ejemplos y tus canciones, juntos',
  readingYours: 'Analizando tus canciones: {progress}\u00a0%',
  ready: plural({
    one: '{n} canción lista',
    many: '{n} de canciones listas',
    other: '{n} canciones listas',
  }),

  // ── The pill over the mic, to a screen reader ──
  pill: 'Canciones: {source}',
  pillWords: 'Canciones: {source}. Se ve la letra',
  pillReading: 'Canciones: {source}. Analizando {title}: {progress}\u00a0%',
  pillWordsReading:
    'Canciones: {source}. Se ve la letra. Analizando {title}: {progress}\u00a0%',
  pillWordsMark: 'Letra',
  progress: '{progress}\u00a0%',

  // ── The sheet ──
  title: 'Canciones',
  lead: 'Las canciones que toca la banda antes de cada entrada. Cada ronda tiene hasta seis entradas.',
  close: 'Cerrar',
  sources: 'Cantar con',
  yourSongs: 'Tus canciones',
  split: plural({
    one: '{n} separada',
    many: '{n} separadas',
    other: '{n} separadas',
  }),
  whileYouSing: 'Mientras cantas',
  showWords: 'Mostrar la letra',
  showWordsLine: 'Muestra la letra que cantas cuando para la música.',

  // ── A song of the singer's own, on its row ──
  notRead: 'Aún sin analizar',
  reading: 'Analizando la canción',
  readingTitle: 'Analizando {title}',
  entries: plural({
    one: '{n} entrada',
    many: '{n} de entradas',
    other: '{n} entradas',
  }),
  noClearEntries: 'Fuera: no tiene entradas claras',
  fewEntries: plural({
    one: 'Fuera: solo {n} entrada clara, necesita {min}',
    many: 'Fuera: solo {n} de entradas claras, necesita {min}',
    other: 'Fuera: solo {n} entradas claras, necesita {min}',
  }),
  tooLong: select({
    phone: 'Fuera: demasiado larga para analizarla en este teléfono',
    iPad: 'Fuera: demasiado larga para analizarla en este iPad',
    tablet: 'Fuera: demasiado larga para analizarla en esta tableta',
  }),
  noVoice: 'Fuera: no tiene voz que analizar',
  unreadable: 'No se ha podido analizar esta canción',
  why: 'Por qué {title} se queda fuera',
  readAgain: 'Analizar {title} otra vez',

  // ── Why a song sits out, under its row ──
  whyTip:
    'Las canciones que mejor funcionan tienen una pausa antes de cada frase y una nota clara al empezarla.',
  whyNoNotes: 'No hemos encontrado notas en su voz.',
  lines: plural({
    one: '{n} frase',
    many: '{n} de frases',
    other: '{n} frases',
  }),
  whyNone:
    'De sus {lines}, ninguna es un sitio claro para entrar. Una canción necesita al menos {min}.',
  whySome: plural({
    one: 'De sus {lines}, solo {n} es un sitio claro para entrar. Una canción necesita al menos {min}.',
    many: 'De sus {lines}, solo {n} son un sitio claro para entrar. Una canción necesita al menos {min}.',
    other:
      'De sus {lines}, solo {n} son un sitio claro para entrar. Una canción necesita al menos {min}.',
  }),
  breathless: plural({
    one: '{n} viene justo después de la frase anterior, sin una pausa en la que la banda toque sola.',
    many: '{n} vienen justo después de la frase anterior, sin una pausa en la que la banda toque sola.',
    other:
      '{n} vienen justo después de la frase anterior, sin una pausa en la que la banda toque sola.',
  }),
  unsteady: plural({
    one: '{n} empieza sin una nota clara: la voz se desliza, raspa o tiembla al entrar.',
    many: '{n} empiezan sin una nota clara: la voz se desliza, raspa o tiembla al entrar.',
    other:
      '{n} empiezan sin una nota clara: la voz se desliza, raspa o tiembla al entrar.',
  }),
  late: plural({
    one: '{n} llega a su nota demasiado tarde, cuando la voz ya ha entrado.',
    many: '{n} llegan a su nota demasiado tarde, cuando la voz ya ha entrado.',
    other: '{n} llegan a su nota demasiado tarde, cuando la voz ya ha entrado.',
  }),
  disagree: plural({
    one: '{n} tiene una primera nota que no hemos podido precisar: dos maneras de oírla no coinciden.',
    many: '{n} tienen una primera nota que no hemos podido precisar: dos maneras de oírla no coinciden.',
    other:
      '{n} tienen una primera nota que no hemos podido precisar: dos maneras de oírla no coinciden.',
  }),
  offKey: plural({
    one: '{n} está un poco desafinada.',
    many: '{n} están un poco desafinadas.',
    other: '{n} están un poco desafinadas.',
  }),
  farOff: plural({
    one: '{n} empieza lejos del resto de las notas de la canción.',
    many: '{n} empiezan lejos del resto de las notas de la canción.',
    other: '{n} empiezan lejos del resto de las notas de la canción.',
  }),
} satisfies Translation<FirstNoteSongsMessages>)
