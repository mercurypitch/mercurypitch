// ============================================================
// The Karaoke room's stage, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeStageMessages } from './karaoke-stage.messages'

export const MESSAGES = registerCatalog(
  'i18n:karaoke-stage.de',
  {
    // ── The song on its way ──
    curtain: 'Der Vorhang geht auf\u00a0…',
    almostReady: 'Gleich geht es los\u00a0…',
    reaching: 'Songbibliothek wird geöffnet',
    downloading: 'Wird heruntergeladen',
    downloaded: '{loaded} von {total}',
    decoding: 'Audio wird decodiert',
    loadingSong: 'Song wird geladen',

    // ── A song that cannot play ──
    tryAgain: 'Noch mal',
    chooseSong: 'Anderen Song wählen',
    stemsLost:
      'Die Spuren konnten nicht geladen werden. Vielleicht sind die Audiodaten beim Neuladen der Seite verloren gegangen.',
    loadFailed: 'Die Spuren konnten nicht geladen werden',
    loadFailedWhy: 'Die Spuren konnten nicht geladen werden: {reason}',
    tooBig: select({
      phone: 'Dieser Song ist zu groß, um auf diesem Handy am Stück zu laufen.',
      iPad: 'Dieser Song ist zu groß, um auf diesem iPad am Stück zu laufen.',
      tablet:
        'Dieser Song ist zu groß, um auf diesem Tablet am Stück zu laufen.',
    }),
    updateSystem:
      'Ab {system} 26 lädt der Song weiter, während er läuft: Aktualisiere {system} unter „Einstellungen“, „Allgemein“, „Softwareupdate“. Oder wähle einen anderen Song.',
    updateWebView:
      'Mit einer neueren Version von Android System WebView lädt der Song weiter, während er läuft: Hol dir das Update bei Google Play. Oder wähle einen anderen Song.',
    chooseOther: 'Wähle einen anderen Song.',

    // ── The song's line, at the top ──
    untitled: 'Dein Song',
    openSongs: '{title}. Songs öffnen',

    // ── The lyrics ──
    findingLyrics: 'Songtext wird gesucht\u00a0…',
    noLyrics: 'Noch kein synchronisierter Text',
    noLyricsHint: 'Such ihn auf LRCLIB oder füge selbst einen hinzu.',
    orAdd: 'oder selbst hinzufügen',
    linesTimed: 'Textzeilen mit dem Gesang synchronisiert',

    // ── The ribbon ──
    ribbon: 'Deine Tonhöhe live: Grün heißt, du bist auf dem Ton',
    findingNotes: 'Für die Noten wird der Gesang analysiert: {percent}',
    tooLong: select({
      phone:
        'Dieser Song ist so lang, dass dieses Handy seine Noten nicht finden kann. Musik und Songtext laufen trotzdem.',
      iPad: 'Dieser Song ist so lang, dass dieses iPad seine Noten nicht finden kann. Musik und Songtext laufen trotzdem.',
      tablet:
        'Dieser Song ist so lang, dass dieses Tablet seine Noten nicht finden kann. Musik und Songtext laufen trotzdem.',
    }),

    // ── The controls ──
    vocals:
      'Originalgesang ein- oder ausschalten (zum Einstellen der Lautstärke ziehen)',
    vocalsBack: 'Originalgesang wieder einschalten',
    vocalsOut: 'Originalgesang stummschalten und selbst singen',
    mic: 'Mikrofon ein- oder ausschalten',
    micOn:
      'Mikrofon an: Die Leiste folgt deiner Tonhöhe. Zum Ausschalten tippen.',
    micOff: 'Sing mit Mikrofon und sieh, wie deine Tonhöhe den Noten folgt',
    musicLevel: 'Lautstärke der Musik',
    musicPercent: plural({ one: '{n} Prozent', other: '{n} Prozent' }),
    musicTip: select({
      phone:
        'Lautstärke der Musik: Zieh, um die Musik wieder lauter zu machen, falls dein Handy sie leiser gestellt hat',
      iPad: 'Lautstärke der Musik: Zieh, um die Musik wieder lauter zu machen, falls dein iPad sie leiser gestellt hat',
      tablet:
        'Lautstärke der Musik: Zieh, um die Musik wieder lauter zu machen, falls dein Tablet sie leiser gestellt hat',
    }),
    toStart: 'Zurück zum Anfang des Songs',
    toStartTip: 'Zurück zum Anfang (für den vorigen Song noch mal tippen)',
    play: 'Abspielen',
    pause: 'Pause',
    nextSong: 'Nächster Song',

    // ── Notices ──
    micQuietens: select({
      phone:
        'Die Geräuschunterdrückung deines Handys macht die Musik leiser, solange das Mikrofon an ist. Mit dem Musikknopf neben dem Mikrofon machst du sie wieder lauter.',
      iPad: 'Die Geräuschunterdrückung deines iPads macht die Musik leiser, solange das Mikrofon an ist. Mit dem Musikknopf neben dem Mikrofon machst du sie wieder lauter.',
      tablet:
        'Die Geräuschunterdrückung deines Tablets macht die Musik leiser, solange das Mikrofon an ist. Mit dem Musikknopf neben dem Mikrofon machst du sie wieder lauter.',
    }),
    micUnavailable: 'Mikrofon nicht verfügbar',
    micLost: 'Das Mikrofon ist nicht mehr verbunden.',
    // The button shows a sign and no word, so the line quotes none.
    musicStopped:
      'Die Musik hat aufgehört. Starte den Song wieder, um weiterzumachen.',
    keyUnavailable:
      'Die Tonart lässt sich gerade nicht ändern, deshalb läuft der Song in seiner Originaltonart.',
  } satisfies Translation<KaraokeStageMessages>,
  { sameAsEnglish: ['pause'] },
)
