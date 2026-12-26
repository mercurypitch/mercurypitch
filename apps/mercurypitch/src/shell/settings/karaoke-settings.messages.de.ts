// ============================================================
// Settings, Karaoke, in German (de-DE): the Karaoke room's settings
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { KaraokeSettingsMessages } from './karaoke-settings.messages'

export const MESSAGES = registerCatalog(
  'i18n:karaoke-settings.de',
  {
    // ── Lyrics ──
    lyrics: 'Songtext',
    lyricsSize: 'Textgröße',

    // ── Playback ──
    playback: 'Wiedergabe',
    playNext: 'Automatisch weiterspielen',
    playNextLine: 'Endet ein Song, startet der nächste in der Liste',
    background: 'Im Hintergrund weiterspielen',
    backgroundLine:
      'Der Song läuft weiter, wenn du die App wechselst oder den Bildschirm sperrst',
    lyricsWindow: 'Songtext in kleinem Fenster zeigen',
    lyricsWindowLineIos:
      'Läuft der Song im Hintergrund, bleibt der Text in einer Ecke des Bildschirms, wenn du die App verlässt',
    lyricsWindowLine:
      'Verlässt du die App während eines Songs, bleibt der Text in einer Ecke des Bildschirms',

    // ── Mercury Sing ──
    mercurySing: 'Mercury Sing',
    findReady: 'Songs durch Singen finden',
    findReadyLine:
      'Wenn der Karaoke-Raum offen ist und nichts läuft, analysiert die App den Gesang jedes Songs. Ist der Schalter aus, ist ein Song bereit, sobald du seine Noten einschaltest.',
  } satisfies Translation<KaraokeSettingsMessages>,
  { sameAsEnglish: ['mercurySing'] },
)
