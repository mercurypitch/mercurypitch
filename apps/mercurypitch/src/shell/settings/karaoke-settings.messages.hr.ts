// ============================================================
// Settings for the Karaoke room, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { KaraokeSettingsMessages } from './karaoke-settings.messages'

export const MESSAGES = registerCatalog(
  'i18n:karaoke-settings.hr',
  {
    // ── Lyrics ──
    lyrics: 'Tekst pjesme',
    lyricsSize: 'Veličina teksta',

    // ── Playback ──
    playback: 'Reprodukcija',
    playNext: 'Automatski pusti sljedeću pjesmu',
    playNextLine: 'Kad pjesma završi, kreće sljedeća s\u00a0popisa',
    background: 'Neka svira i u pozadini',
    backgroundLine:
      'Pjesma se nastavlja kad otvoriš drugu aplikaciju ili zaključaš\u00a0zaslon',
    lyricsWindow: 'Prikaži tekst u malom prozoru',
    lyricsWindowLineIos:
      'Ako pjesma svira u pozadini, tekst ostaje u kutu zaslona kad izađeš iz\u00a0aplikacije',
    lyricsWindowLine:
      'Ako izađeš iz aplikacije dok pjesma svira, tekst ostaje u kutu\u00a0zaslona',

    // ── Mercury Sing ──
    mercurySing: 'Mercury Sing',
    findReady: 'Pripremi pjesme za Mercury Sing',
    // The switch's name has no room for "to find by singing": this says it.
    findReadyLine:
      'Dok je soba Karaoke otvorena, a glazba ne svira, aplikacija analizira vokal svake pjesme, pa je možeš pronaći pjevanjem. Kad je to isključeno, pjesma je spremna čim uključiš njezine\u00a0note.',
  } satisfies Translation<KaraokeSettingsMessages>,
  { sameAsEnglish: ['mercurySing'] },
)
