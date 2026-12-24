// ============================================================
// The Room noise screen, in German (de-DE): how much noise to ignore
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). A
// quiet or a loud room is said of the place, `wo es leise ist`: `Raum` is a
// room of the app.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { RoomNoiseMessages } from './room-noise.messages'

export const MESSAGES = registerCatalog('i18n:room-noise.de', {
  caption: 'Wie stark die App Geräusche aus der Umgebung ignoriert.',
  group: 'Umgebungsgeräusche',
  quietLine: 'Wo es leise ist: Selbst die leisesten Töne kommen durch',
  homeLine: 'Für die meisten Orte',
  noisyLine:
    'Wo es laut ist: Es wird mehr Lärm ignoriert, und damit auch mehr von deiner Stimme',
  setByHand: 'Von Hand eingestellt',
} satisfies Translation<RoomNoiseMessages>)
