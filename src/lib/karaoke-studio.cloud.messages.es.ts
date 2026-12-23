// ============================================================
// A song's card that can be sent again, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// The original is the file the singer brought in: `el original`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { KaraokeStudioCloudMessages } from './karaoke-studio.cloud.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-studio-cloud.es', {
  interrupted: 'Interrumpida. Inténtalo otra vez.',

  looking: 'Buscando el original',
  lookingText: 'Se guarda hasta que la canción esté lista.',
  kept: 'El original está guardado',
  keptText: 'Procésalo otra vez para terminar las pistas de karaoke.',
  gone: 'El original ya no está',
  goneText: 'Elimina esta tarjeta o vuelve a importar la canción.',
} satisfies Translation<KaraokeStudioCloudMessages>)
