// ============================================================
// Voice Mirror's results, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md,
// section 4.9). A note is `getroffen`. What the voice does while it holds one
// is said of the note, which `sinkt` or `steigt`, as a choir says it. Breath
// support is `Dein Atem trägt`: `Atemstütze` is a singing teacher's word. A
// type of voice is `am ehesten Tenor`, a leaning and no verdict.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { MirrorResultsMessages } from './mirror-results.messages'

export const MESSAGES = registerCatalog(
  'i18n:mirror-results.de',
  {
    // ── The two scores ──
    lamp: select({
      bullseye: '{note}: genau getroffen',
      hit: '{note}: getroffen',
      close: '{note}: knapp daneben',
      miss: '{note}: nicht getroffen',
      'no-voice': '{note}: kein Ton zu hören',
    }),
    hits: plural({
      one: 'Du hast {hits} von {n} Ton auf ein Drittel eines Halbtons genau\u00a0getroffen.',
      other:
        'Du hast {hits} von {n} Tönen auf ein Drittel eines Halbtons genau\u00a0getroffen.',
    }),
    baseline:
      'Das lässt sich üben, und jetzt kennst du deinen\u00a0Ausgangspunkt.',
    scoop:
      'Du gleitest etwa {ms}\u00a0ms lang von unten in die Töne hinein. Versuch, sie direkt zu\u00a0treffen.',
    onset: 'Sauberer Einsatz: Nach etwa {ms}\u00a0ms bist du auf dem\u00a0Ton.',
    driftFlat: plural({
      one: 'Beim Halten ist der Ton um etwa {drift}\u00a0Cent pro Sekunde gesunken, mit Schwankungen von ±{n}\u00a0Cent.',
      other:
        'Beim Halten ist der Ton um etwa {drift}\u00a0Cent pro Sekunde gesunken, mit Schwankungen von ±{n}\u00a0Cent.',
    }),
    driftSharp: plural({
      one: 'Beim Halten ist der Ton um etwa {drift}\u00a0Cent pro Sekunde gestiegen, mit Schwankungen von ±{n}\u00a0Cent.',
      other:
        'Beim Halten ist der Ton um etwa {drift}\u00a0Cent pro Sekunde gestiegen, mit Schwankungen von ±{n}\u00a0Cent.',
    }),
    vibratoIs: plural({
      one: 'Vibrato: {rate}\u00a0Hz, ±{n}\u00a0Cent. Das gehört zu deiner Stimme und kostet dich keine\u00a0Punkte.',
      other:
        'Vibrato: {rate}\u00a0Hz, ±{n}\u00a0Cent. Das gehört zu deiner Stimme und kostet dich keine\u00a0Punkte.',
    }),
    noRange:
      'Diesmal konnte kein Stimmumfang gemessen werden. Meist hilft ein leiserer\u00a0Ort.',

    // ── The picture, and the voice twin on its back ──
    voiceprintSays: 'Dein Stimmabdruck: {readings}',
    semitones: plural({ one: '{n} Halbton', other: '{n} Halbtöne' }),
    score: select({
      accuracy: 'Genauigkeit {score}',
      steadiness: 'Stabilität {score}',
    }),
    voiceprint: 'Dein Stimmabdruck',
    reveal: 'Stimmzwilling enthüllen',
    showVoiceprint: 'Stimmabdruck zeigen',
    tapToMeet: 'tippen, um deinen Stimmzwilling zu\u00a0sehen',
    flipBack: 'wieder umdrehen',
    typeAndTwin: '{type} · wie {singer}',
    onlyAHint:
      'Ein spielerischer Vergleich nach dem Stimmumfang. Stimmlage und Stimmzwilling hängen noch von anderem ab, deshalb bleibt es ein\u00a0Anhaltspunkt.',

    // ── The range test's own answer ──
    rangeResult: 'Ergebnis der Messung',
    yourRange: 'Dein Stimmumfang: {notes}',
    closest: 'am ehesten\u00a0{type}',
    rangeNote:
      'Die Stimmlage ist eine grobe Orientierung, kein Urteil: Auch die Klangfarbe zählt und die Tonlage, in der du bequem singst. Genauigkeit und Stabilität findest du weiter\u00a0unten.',

    // ── The buttons ──
    share: 'Stimmabdruck teilen',
    shareHint: 'Die Karte mit dem Stimmabdruck teilen, ohne Porträt',
    shareTwin: 'Stimmzwilling teilen',
    shareTwinHint:
      'Die Karte mit dem Porträt deines Stimmzwillings hinter den Daten teilen',
    copyLink: 'Link kopieren',
    copyLinkHint: 'Einen Link kopieren, der diesen Stimmabdruck öffnet',
    openApp: 'MercuryPitch öffnen',
    options: 'Optionen',
    startOver: 'Von vorn anfangen',
    saved:
      'Auf diesem Gerät gespeichert. Komm wieder, wann du magst, und sieh, was sich verändert\u00a0hat.',

    // ── The options of the picture ──
    optionsTitle: 'Optionen der Karte',
    closeOptions: 'Optionen der Karte schließen',
    trace: 'Tonhöhenlinie',
    traceHint: 'Zeichnet den Weg deiner Stimme auf die\u00a0Karte.',
    story: 'Story-Format',
    storyHint:
      'Eine Karte im Hochformat (9:16) für Storys statt der\u00a0quadratischen.',
    twinTrace: 'Linie auf dem Stimmzwilling',
    twinTraceHint:
      'Ist sie aus, bleibt das Gesicht deines Stimmzwillings\u00a0frei.',
    twinData: 'Daten auf dem Stimmzwilling',
    twinDataHint:
      'Zeigt Stimmumfang, Genauigkeit und Stabilität anstelle des\u00a0Textes.',
    copyCard: 'Bild der Karte kopieren',

    // ── Free Sing ──
    freeSing: 'Freies Singen',
    inUse: 'genutzter\u00a0Umfang',
    livesAround:
      'Deine Stimme kreist um {note} · bequemer\u00a0Bereich: {notes}',
    breath: 'Atem',
    style: 'Stil',
    vibrato: 'Vibrato',
    phrases: plural({
      one: '{n} Phrase: typisch sind {median}\u00a0s, die längste dauert {longest}\u00a0s.',
      other:
        '{n} Phrasen: typisch sind {median}\u00a0s, die längste dauert {longest}\u00a0s.',
    }),
    breathSays: select({
      solid: 'Dein Atem trägt\u00a0gut.',
      building: 'Auf deinem Atem lässt sich\u00a0aufbauen.',
    }),
    styleSays: select({
      mover:
        'Du bist gern in Bewegung: Deine Melodie geht viel auf und\u00a0ab.',
      sustainer: 'Du lässt dir gern Zeit: Lange Töne sind dein\u00a0Zuhause.',
      both: 'Bei dir halten sich lange Töne und Bewegung die\u00a0Waage.',
    }),
    vibratoFree: plural({
      one: '{rate}\u00a0Hz, ±{n}\u00a0Cent auf deinem längsten Ton. Das gehört zu deiner Stimme und darf gern so\u00a0bleiben.',
      other:
        '{rate}\u00a0Hz, ±{n}\u00a0Cent auf deinem längsten Ton. Das gehört zu deiner Stimme und darf gern so\u00a0bleiben.',
    }),
    shareMine: 'Meinen Stimmabdruck teilen',
    copy: 'Kopieren',
    copyHint: 'Das Bild des Stimmabdrucks in die Zwischenablage kopieren',
    singAgain: 'Noch mal singen',
    notEnough: 'Es war zu wenig zu\u00a0hören',
    quieterRoom:
      'Meist hilft ein leiserer Ort, oder du singst etwas\u00a0lauter.',
  } satisfies Translation<MirrorResultsMessages>,
  { sameAsEnglish: ['vibrato'] },
)
