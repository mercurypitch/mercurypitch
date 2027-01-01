// ============================================================
// Adding a song's lyrics, in French (fr-FR): the search and your own words
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// What the search finds is a song, so it is `trouvée`: a `résultat` is a
// score in this app.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { AddLyricsMessages } from './add-lyrics.messages'

export const MESSAGES = registerCatalog(
  'i18n:add-lyrics.fr',
  {
    // ── The search ──
    searchHint: 'Artiste - Titre',
    searchName: 'Chercher des paroles par artiste et titre',
    search: 'Chercher',
    searchTip: 'Chercher sur LRCLIB',
    matches: plural({
      one: '{n}\u00a0chanson trouvée',
      many: '{n} de chansons trouvées',
      other: '{n}\u00a0chansons trouvées',
    }),
    closest: 'La plus proche',
    timed: 'LRC',

    // ── Your own words ──
    chooseFile: 'Choisir un fichier .lrc ou .txt',
    chooseFileHint:
      '.lrc\u00a0: paroles synchronisées\u00a0· .txt\u00a0:\u00a0paroles\u00a0seules',
    readingFile: 'Lecture du fichier…',
    paste: 'Coller les paroles',
    openLrclib: 'Ouvrir LRCLIB',

    // ── The box to paste into ──
    // Not `tes paroles`: they are the song's.
    pasteTitle: 'Colle les paroles',
    readClipboard: 'Lire le presse-papiers',
    readClipboardTip: 'Coller le contenu du presse-papiers',
    pasteHint: 'Colle ou écris les paroles ici…',
    cancel: 'Annuler',
    useLyrics: 'Utiliser ces paroles',

    // ── What went wrong, in red under them ──
    badType:
      'Ce type de fichier n’est pas accepté. Choisis un .txt ou un\u00a0.lrc.',
    emptyFile:
      'Ce fichier ne contient pas de paroles. Choisis-en un\u00a0autre.',
    unreadableFile: 'Ce fichier n’a pas pu être lu. Essaie avec un\u00a0autre.',
    emptyBox: 'Colle ou écris d’abord les\u00a0paroles.',
    noClipboard:
      'Le presse-papiers n’a pas pu être lu. Garde le doigt appuyé sur le cadre pour\u00a0coller.',
  } satisfies Translation<AddLyricsMessages>,
  { sameAsEnglish: ['timed'] },
)
