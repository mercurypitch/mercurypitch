// ============================================================
// The Karaoke settings screen, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { KaraokeSettingsMessages } from './karaoke-settings.messages'

export const MESSAGES = registerCatalog(
  'i18n:karaoke-settings.fr',
  {
    // ── Lyrics ──
    lyrics: 'Paroles',
    lyricsSize: 'Taille du texte',

    // ── Playback ──
    playback: 'Lecture',
    playNext: 'Enchaîner les chansons',
    playNextLine:
      'Quand une chanson se termine, la suivante de la liste commence',
    background: 'Continuer en arrière-plan',
    backgroundLine:
      'La chanson continue quand tu changes d’app ou que tu verrouilles l’écran',
    lyricsWindow: 'Paroles dans une petite fenêtre',
    lyricsWindowLineIos:
      'Si la chanson continue en arrière-plan, les paroles restent dans un coin de l’écran quand tu quittes l’app',
    lyricsWindowLine:
      'Si tu quittes l’app pendant une chanson, les paroles restent dans un coin de l’écran',

    // ── Mercury Sing ──
    mercurySing: 'Mercury Sing',
    findReady: 'Préparer les chansons à l’avance',
    findReadyLine:
      'Quand la salle Karaoke est ouverte et la musique arrêtée, l’app analyse le chant de chaque chanson. Sans cette option, une chanson est prête dès que tu affiches ses notes.',
  } satisfies Translation<KaraokeSettingsMessages>,
  { sameAsEnglish: ['mercurySing'] },
)
