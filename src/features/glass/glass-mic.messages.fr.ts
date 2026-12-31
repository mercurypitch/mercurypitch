// ============================================================
// Break glass, the lines about the microphone, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). The
// rest of this screen is src/lib/mic-panel.messages.fr.ts.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { GlassMicMessages } from './glass-mic.messages'

export const MESSAGES = registerCatalog('i18n:glass-mic.fr', {
  here: 'Nous analysons ta voix ici\u00a0même, dans ton navigateur.',
  quietWays:
    'Ferme les autres apps qui utilisent peut-être le micro, vérifie dans le navigateur que le micro est autorisé, puis refais le test.',
} satisfies Translation<GlassMicMessages>)
