// ============================================================
// The Karaoke settings screen, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { KaraokeSettingsMessages } from './karaoke-settings.messages'

export const MESSAGES = registerCatalog(
  'i18n:karaoke-settings.it',
  {
    // ── Lyrics ──
    lyrics: 'Testo',
    lyricsSize: 'Dimensioni testo',

    // ── Playback ──
    playback: 'Riproduzione',
    playNext: 'Prossima canzone in\u00a0automatico',
    playNextLine: 'Quando una canzone finisce, parte la successiva dell’elenco',
    background: 'Riproduzione in\u00a0background',
    backgroundLine:
      'La canzone continua quando cambi app o blocchi lo\u00a0schermo',
    lyricsWindow: 'Testo in una piccola\u00a0finestra',
    lyricsWindowLineIos:
      'Se la canzone continua in background, il testo resta in un angolo dello schermo quando esci dall’app',
    lyricsWindowLine:
      'Se esci dall’app durante una canzone, il testo resta in un angolo dello\u00a0schermo',

    // ── Mercury Sing ──
    mercurySing: 'Mercury Sing',
    findReady: 'Prepara le canzoni in\u00a0anticipo',
    // The switch's name has no room for "to find by singing": this says it.
    findReadyLine:
      'Con la stanza Karaoke aperta e la musica ferma, l’app analizza la voce di tutte le canzoni, così poi le trovi cantando. Senza questa opzione, una canzone è pronta quando ne attivi le\u00a0note.',
  } satisfies Translation<KaraokeSettingsMessages>,
  { sameAsEnglish: ['mercurySing'] },
)
