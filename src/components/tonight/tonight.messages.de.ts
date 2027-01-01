// ============================================================
// The plus on the karaoke stage, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { TonightMessages } from './tonight.messages'

export const MESSAGES = registerCatalog(
  'i18n:tonight.de',
  {
    add: 'Song hinzufügen',
    close: 'Schließen',
    sheet: 'Song hinzufügen und durch den Abend führen',
    addTab: 'Song hinzufügen',
    nextTab: 'Als Nächstes',
    find: 'Song suchen',
    noMatch: 'Kein Song mit diesem\u00a0Namen',
    gone: 'Diesen Song gibt es hier nicht\u00a0mehr',
    noSongs:
      'Hier sind noch keine Songs. Geh zurück und füge einen\u00a0hinzu.',
    playlists: 'Deine Playlists',
    inList: 'Auf der Liste',
    onStage: 'Auf der Bühne',
    empty: 'Danach kommt noch\u00a0nichts',
    next: 'Nächster Song',
    back: 'Zurück',
    who: 'Wer singt?',
    name: 'Name',
    addToList: 'Auf die Liste setzen',
    singNow: 'Jetzt singen',
    moveUp: 'Nach oben',
    takeOff: 'Von der Liste nehmen',
    lastSong: 'Das war der letzte\u00a0Song',
    endList: 'Liste beenden',
    leaveTitle: 'Liste beenden?',
    stillWaiting: plural({
      one: '{n} Song wartet noch.',
      other: '{n} Songs warten noch.',
    }),
    stay: 'Weitersingen',
  } satisfies Translation<TonightMessages>,
  { sameAsEnglish: ['name'] },
)
