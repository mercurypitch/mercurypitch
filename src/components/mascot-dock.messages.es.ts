// ============================================================
// Merc in the corner of the page, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// Merc is a person: `arrastra a Merc`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { MascotDockMessages } from './mascot-dock.messages'

export const MESSAGES = registerCatalog('i18n:mascot-dock.es', {
  move: 'Merc: arrastra para cambiarlo de sitio, o pulsa Intro para llevarlo a la esquina siguiente',
  drag: 'Arrastra a Merc a donde quieras',
} satisfies Translation<MascotDockMessages>)
