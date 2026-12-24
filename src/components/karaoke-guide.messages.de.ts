// ============================================================
// The karaoke studio's guide, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { KaraokeGuideMessages } from './karaoke-guide.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-guide.de', {
  // ── The way through ──
  previousStep: 'Voriger Schritt',
  nextStep: 'Nächster Schritt',
  goToStep: 'Zu Schritt {n}',
  next: 'Weiter',
  close: 'Schließen',

  // ── The first step ──
  whatItDoes: 'Was der Karaoke-Raum kann',
  playsExamples:
    'Hier laufen {examples} als Karaoke: Gesang und Musik liegen auf getrennten Spuren. So kannst du den Originalgesang stummschalten und die Band behalten, und die App wertet deine Tonhöhe anhand der echten Melodie.',
  theExamples: 'die Beispielsongs',
  exampleSongs: 'Beispiele, die zur App gehören',
  splitApart: 'Gesang und Musik getrennt',
  lyricsAndScore: 'Songtext, deine Tonhöhe und dein Ergebnis',
  nothingStreamed: 'Es wird nichts gestreamt und nichts heruntergeladen.',
  playOffline: 'Die Beispielsongs laufen offline.',

  // ── The second step, without Cloud ──
  examplesStep: 'Die Beispielsongs',
  inTheRoom: 'Im Karaoke-Raum',
  tapTitle: 'Tippe auf den Titel des Songs',
  tapTitleText:
    'Die Liste „Songs“ öffnet sich. Die Beispielsongs stehen unter „Beispiele“.',
  pickExample: 'Wähle einen Beispielsong',
  pickExampleText: 'Er ist bereit zum Singen, mit Songtext.',
  inTheStudio: 'Oder wähle einen im Studio',
  inTheStudioText: 'Zum Singen geht es zurück in den Karaoke-Raum.',

  // ── The third step: singing ──
  singIt: 'Sing den Song',
  muteVocal: 'Schalte den Gesang stumm',
  muteVocalText:
    'Tippe rechts auf das Bühnenmikrofon, um den Originalgesang stummzuschalten und selbst zu singen. Zieh daran, um ihn leise als Orientierung zu behalten, während du den Song lernst.',
  turnMicOn: 'Schalte das Mikrofon ein',
  turnMicOnText:
    'Beim Singen erscheint deine Tonhöhe über der Melodie des Originalgesangs. Am Ende des Durchgangs wird jeder Ton einzeln gewertet.',
  addLyrics: 'Füge einen Songtext hinzu',
  addLyricsText:
    'Der Raum findet synchronisierte Texte, wo es welche gibt. Fehlt einem Song der Text, kannst du auf LRCLIB suchen oder selbst einen hinzufügen.',

  // ── The last step: finding a song by singing it ──
  findsSong:
    '{name} findet einen Song, wenn du ihn singst oder summst. Im Studio heißt es {sing} und steht hinter dem Zahnrad unter „Ansicht“. Solange Mercury Sing im Karaoke-Raum geöffnet ist, lernt es jeden Song mit Noten kennen.',
  tapMic: 'Tippe auf das Mikrofon',
  tapMicText: 'Sing oder summ die Melodie ein paar Sekunden lang.',
  pickMatch: 'Wähle den richtigen Song',
  pickMatchText: 'Ganz oben steht der Song, dessen Melodie am besten passt.',
  backToRoom: 'Zurück in den Raum',
  backToRoomText: 'Der Song läuft im Karaoke-Raum, und du kannst singen.',
  readySetting: 'Für das Vorbereiten der Songs gibt es eine Einstellung.',
  readySettingText:
    'Ob neue Songs zum Finden vorbereitet werden, legst du unter Mehr → Einstellungen → Karaoke → Mercury Sing fest.',
} satisfies Translation<KaraokeGuideMessages>)
