// ============================================================
// How First note works, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { FirstNoteHelpMessages } from './first-note-help.messages'

export const MESSAGES = registerCatalog('i18n:first-note-help.es', {
  title: 'Cómo funciona Primera nota',
  lead: 'Entra en la primera nota de la voz, solo con la banda.',
  close: 'Cerrar',
  roundBand: 'La banda toca una canción, sin la voz.',
  roundStop: 'Marca la cuenta de entrada y deja de tocar donde entra la voz.',
  roundSing: 'Canta la primera nota de la voz. Vale cualquier octava.',
  roundHold: 'Mantenla hasta que entre en la luz, y la canción sigue.',
  needsTitle: 'Dónde puede parar una canción',
  needsLead:
    'Primera nota escucha cada canción y busca sitios donde parar la banda y pedir la siguiente nota. Cada sitio necesita:',
  pauseName: 'Una pausa antes de la frase',
  pauseLine:
    'La banda toca sola un momento, 1,6 segundos o más, para que oigas dónde estás.',
  clearName: 'Una primera nota clara',
  clearLine:
    'La voz llega a ella directamente, sin deslizarse, raspar ni gruñir al entrar.',
  sureName: 'Una nota que no deja dudas',
  sureLine:
    'Dos maneras de oír la voz coinciden en ella, está afinada y queda cerca del resto de la canción.',
  few: plural({
    one: 'Una canción necesita al menos {n} sitio así. Si se canta frase tras frase, con pocas pausas, se prueba también con pausas más cortas, de 0,6 segundos o más, donde su letra sincronizada empieza una frase. Si aun así le faltan sitios, la canción se queda fuera: la i a su lado, en Canciones, dice por qué.',
    many: 'Una canción necesita al menos {n} de sitios así. Si se canta frase tras frase, con pocas pausas, se prueba también con pausas más cortas, de 0,6 segundos o más, donde su letra sincronizada empieza una frase. Si aun así le faltan sitios, la canción se queda fuera: la i a su lado, en Canciones, dice por qué.',
    other:
      'Una canción necesita al menos {n} sitios así. Si se canta frase tras frase, con pocas pausas, se prueba también con pausas más cortas, de 0,6 segundos o más, donde su letra sincronizada empieza una frase. Si aun así le faltan sitios, la canción se queda fuera: la i a su lado, en Canciones, dice por qué.',
  }),
} satisfies Translation<FirstNoteHelpMessages>)
