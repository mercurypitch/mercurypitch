// ============================================================
// Voice Mirror's start screens, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md,
// section 4.9). `Cantante` shows a man or a woman in every word beside it, so a
// famous singer is `una voce celebre`. In the title of that door the verb
// shines with the last words, and the line breaks before it. `Canta e basta` is
// said with a smile: sing, and nothing else.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { MirrorStartMessages } from './mirror-start.messages'

export const MESSAGES = registerCatalog('i18n:mirror-start.it', {
  // ── The doors ──
  headline: select({
    'vocal-range': 'Trova la tua {lit}',
    'voice-type': 'Trova il tuo {lit}',
    'singer-match': 'Quale voce celebre {lit}',
    'voice-mirror': 'Scopri la tua {lit}',
    'free-sing': 'Canta {lit}',
  }),
  lit: select({
    'vocal-range': 'estensione vocale.',
    'voice-type': 'tipo di voce.',
    'singer-match': 'ha la tua estensione?',
    'voice-mirror': 'voce gemella.',
    'free-sing': 'e basta.',
  }),
  lede: select({
    'vocal-range':
      'Fai scivolare la voce dalla tua nota più grave alla più acuta, senza forzare. Il risultato mostra prima di tutto queste due note, quanti semitoni le separano e, a titolo indicativo, il tuo tipo di voce. Altre due prove brevi misurano precisione e\u00a0stabilità.',
    'voice-type':
      'Fai scivolare la voce dalla tua nota più grave alla più acuta, senza forzare. Il risultato mostra a quale dei sei tipi di voce, dal basso al soprano, la tua estensione si sovrappone di più: un’indicazione, non un giudizio. Altre due prove brevi misurano precisione e\u00a0stabilità.',
    'singer-match':
      'Fai scivolare la voce dalla tua nota più grave alla più acuta e poi torna giù, senza forzare. Misuriamo le note che raggiungi davvero, troviamo tra sei tipi di voce il più vicino alla tua estensione e ti presentiamo una voce celebre di quel tipo, su una scheda da conservare o\u00a0condividere.',
    'voice-mirror':
      'Tre brevi prove da cantare: misuriamo la tua estensione, ti presentiamo una voce celebre dello stesso tipo della tua, poi disegniamo la tua impronta vocale, che puoi\u00a0condividere.',
    'free-sing':
      'Quaranta secondi di quello che vuoi, anche quello che canti sotto la doccia. Niente note da centrare e nessun punteggio: misuriamo l’estensione che usi davvero, la nota a cui torni sempre e la durata delle tue\u00a0frasi.',
  }),
  start: select({
    'vocal-range': 'Misura la mia estensione',
    'voice-type': 'Trova il mio tipo\u00a0di\u00a0voce',
    'singer-match': 'Trova chi ha la\u00a0mia\u00a0estensione',
    'voice-mirror': 'Trova la mia voce\u00a0gemella',
    'free-sing': 'Canta e basta\u00a0·\u00a040\u00a0s',
  }),
  howItWorks: select({
    'vocal-range': 'Come funziona il test',
    'voice-type': 'Come funziona il test',
    'singer-match': 'Come funziona il confronto',
    'voice-mirror': 'Come funziona',
    'free-sing': 'Come funziona',
  }),
  breakGlass: 'Rompi il vetro con la voce',

  // ── The "i" in the corner ──
  privacy: 'Privacy: come viene trattato il tuo audio',
  onlyYou: 'Solo tu puoi sentire la tua\u00a0voce.',
  analyzedHere: 'L’analisi avviene proprio qui, nel tuo\u00a0browser.',

  // ── A voiceprint that somebody sent ──
  sentToYou: 'Qualcuno ti ha mandato\u00a0questo',
  twinOf: '{singer} è la voce\u00a0gemella di {name}',
  theirTwin: 'La sua voce gemella: {singer}',
  voiceprintOf: 'L’impronta vocale di {name}',
  theirVoiceprint: 'La sua impronta vocale',
  octaves: plural({
    one: '{n}\u00a0ottava',
    many: '{n}\u00a0di ottave',
    other: '{n}\u00a0ottave',
  }),
  semitones: plural({
    one: '{n}\u00a0semitono',
    many: '{n}\u00a0di semitoni',
    other: '{n}\u00a0semitoni',
  }),
  firstStep:
    'Canta qualche nota: misuriamo la tua estensione e ti presentiamo una voce celebre dello stesso tipo della\u00a0tua.',
  secondStep:
    'Continua per circa un minuto: misuriamo anche la precisione e la stabilità, e la prossima volta avrai un punteggio da\u00a0battere.',
  meetYours: 'Scopri la tua voce',
} satisfies Translation<MirrorStartMessages>)
