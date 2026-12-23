// ============================================================
// The update screen, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md): tú,
// the title an instruction and the button an infinitive; `toma` and
// `canción`; `este teléfono`, `este iPad`, `esta tableta`; the version
// written as the store writes it; and the stores by their own names, `el App
// Store` as Apple writes it in Spain, `Google Play` bare. The servers here
// answer and refuse this version, so they are named: `Mercury Pitch no
// responde` is for servers that do not answer.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { UpdateMessages } from './update.messages'

export const MESSAGES = registerCatalog('i18n:update-screen.es', {
  title: 'Actualiza Mercury Pitch',
  text: select({
    phone:
      'La versión {version} ya no funciona con los servidores de Mercury Pitch. Tus tomas y tus canciones se quedan en este teléfono.',
    iPad: 'La versión {version} ya no funciona con los servidores de Mercury Pitch. Tus tomas y tus canciones se quedan en este iPad.',
    tablet:
      'La versión {version} ya no funciona con los servidores de Mercury Pitch. Tus tomas y tus canciones se quedan en esta tableta.',
  }),
  open: select({
    appStore: 'Abrir el App Store',
    googlePlay: 'Abrir Google Play',
  }),
  updateInStore: 'Abre el App Store y actualiza Mercury Pitch allí.',
} satisfies Translation<UpdateMessages>)
