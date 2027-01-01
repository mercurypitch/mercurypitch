// ============================================================
// The first song of one's own on Karaoke Night, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { OwnSongMessages } from './own-song.messages'

export const MESSAGES = registerCatalog('i18n:own-song.es', {
  kicker: 'Tu canción',
  chooseSong: 'Elegir una canción',
  costs: 'Cuánto cuesta una canción',
  createAccount: 'Crear mi cuenta gratis',
  serverGift: plural({
    one: '{n}\u00a0canción gratis en nuestro servidor, con calidad de estudio.',
    many: 'Hasta {n} de canciones gratis en nuestro servidor, con calidad de estudio.',
    other:
      'Hasta {n}\u00a0canciones gratis en nuestro servidor, con calidad de estudio.',
  }),
  freeHere:
    'Gratis en este dispositivo. Se descargan {size} una sola vez y luego cada canción tarda entre {from} y {to}\u00a0minutos, más o menos.',
  onOurServers: 'Nuestro servidor la separa, con calidad de estudio.',
  loading: 'Primero se descargan {size}',
  then: 'Después se separan la voz y la música: entre {from} y {to}\u00a0minutos, más o menos.',
  working: 'Separando la voz y la música.',
  expected: 'Entre {from} y {to}\u00a0minutos, más o menos',
  left: plural({
    one: 'Queda más o menos {n}\u00a0minuto',
    many: 'Quedan más o menos {n} de minutos',
    other: 'Quedan más o menos {n}\u00a0minutos',
  }),
  saving: 'Guardando tu canción',
  keepOpen: 'Deja esta página abierta.',
  starting: 'Tu canción empieza enseguida',
  percent: '{percent} listo',
  mayLeave: 'Puedes salir de esta página. Tu canción estará aquí.',
  cancel: 'Cancelar',
  downloadStopped:
    'La descarga se ha detenido. Revisa tu conexión y vuelve a intentarlo.',
  downloadUnavailable:
    'La descarga no está disponible ahora mismo. Vuelve a intentarlo en unos minutos.',
  notSplitHere:
    'En este navegador no se han podido separar la voz y la música. Recarga la página y vuelve a intentarlo, o ábrela en otro navegador.',
  pageIncomplete:
    'Una parte de esta página no se ha cargado. Revisa tu conexión y recarga la página.',
  notFinished: 'Esta canción quedó a medias.',
  startAgain: 'Empezar otra vez',
  removeIt: 'Quitarla',
  markMinutes: plural({
    one: '{n}\u00a0min',
    many: '{n}\u00a0min',
    other: '{n}\u00a0min',
  }),
  markLabel: '{name}: {state}. Mostrar.',
} satisfies Translation<OwnSongMessages>)
