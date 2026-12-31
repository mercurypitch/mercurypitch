// ============================================================
// Voice Mirror's results, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md,
// section 4.9). Of two numbers in a line the noun goes first, `Note intonate:
// 3 su 5` (section 6). What somebody likes to sing is said of the voice, so it
// tells of no man and no woman. The picture is `la scheda`: `l’impronta` alone
// is a finger's, and with `vocale` the button runs past its line.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { MirrorResultsMessages } from './mirror-results.messages'

export const MESSAGES = registerCatalog(
  'i18n:mirror-results.it',
  {
    // ── The two scores ──
    lamp: select({
      bullseye: '{note}: in pieno sulla nota',
      hit: '{note}: sulla nota',
      close: '{note}: quasi sulla nota',
      miss: '{note}: nota mancata',
      'no-voice': '{note}: nessuna nota rilevata',
    }),
    hits: plural({
      one: 'Note intonate, entro un terzo di semitono: {hits}\u00a0su\u00a0{n}.',
      many: 'Note intonate, entro un terzo di semitono: {hits}\u00a0su\u00a0{n}.',
      other:
        'Note intonate, entro un terzo di semitono: {hits}\u00a0su\u00a0{n}.',
    }),
    baseline:
      'È un’abilità che si allena, e questo è un vero punto di\u00a0partenza.',
    scoop:
      'Arrivi sulle note dal basso, in circa {ms}\u00a0ms. Prova a centrarle\u00a0subito.',
    onset: 'Entrata netta: sei sulla nota in circa\u00a0{ms}\u00a0ms.',
    driftFlat: plural({
      one: 'La tua nota tenuta è scesa di circa {drift}\u00a0cent al secondo, con un’oscillazione di ±{n}\u00a0cent.',
      many: 'La tua nota tenuta è scesa di circa {drift}\u00a0cent al secondo, con un’oscillazione di ±{n}\u00a0di\u00a0cent.',
      other:
        'La tua nota tenuta è scesa di circa {drift}\u00a0cent al secondo, con un’oscillazione di ±{n}\u00a0cent.',
    }),
    driftSharp: plural({
      one: 'La tua nota tenuta è salita di circa {drift}\u00a0cent al secondo, con un’oscillazione di ±{n}\u00a0cent.',
      many: 'La tua nota tenuta è salita di circa {drift}\u00a0cent al secondo, con un’oscillazione di ±{n}\u00a0di\u00a0cent.',
      other:
        'La tua nota tenuta è salita di circa {drift}\u00a0cent al secondo, con un’oscillazione di ±{n}\u00a0cent.',
    }),
    vibratoIs: plural({
      one: 'Vibrato: {rate}\u00a0Hz, ±{n}\u00a0cent. È un pregio, e non abbassa il tuo\u00a0punteggio.',
      many: 'Vibrato: {rate}\u00a0Hz, ±{n}\u00a0di\u00a0cent. È un pregio, e non abbassa il tuo\u00a0punteggio.',
      other:
        'Vibrato: {rate}\u00a0Hz, ±{n}\u00a0cent. È un pregio, e non abbassa il tuo\u00a0punteggio.',
    }),
    noRange:
      'Questa volta non è stato possibile misurare la tua estensione. Di solito basta un posto più\u00a0silenzioso.',

    // ── The picture, and the voice twin on its back ──
    voiceprintSays: 'La tua impronta vocale: {readings}',
    semitones: plural({
      one: '{n}\u00a0semitono',
      many: '{n}\u00a0semitoni',
      other: '{n}\u00a0semitoni',
    }),
    score: select({
      accuracy: 'precisione {score}',
      steadiness: 'stabilità {score}',
    }),
    voiceprint: 'La tua impronta vocale',
    reveal: 'Svela la mia voce gemella',
    showVoiceprint: 'Mostra la mia impronta vocale',
    tapToMeet: 'tocca per scoprire la tua voce\u00a0gemella',
    flipBack: 'tocca per tornare all’impronta\u00a0vocale',
    typeAndTwin: '{type} · come {singer}',
    onlyAHint:
      'Un accostamento per gioco. Il tipo di voce e la voce gemella non dipendono soltanto dall’estensione: prendilo come\u00a0un’indicazione.',

    // ── The range test's own answer ──
    rangeResult: 'Risultato del test',
    yourRange: 'La tua estensione vocale: {notes}',
    closest: 'tipo più vicino:\u00a0{type}',
    rangeNote:
      'Il tipo di voce è un’indicazione di massima, non un giudizio: contano anche il timbro e le note che canti senza forzare. Più in basso trovi precisione e\u00a0stabilità.',

    // ── The buttons ──
    share: 'Condividi la\u00a0scheda',
    shareHint: 'Condividi la scheda dell’impronta vocale, senza ritratto',
    shareTwin: 'Con la voce\u00a0gemella',
    shareTwinHint:
      'Condividi la scheda con il ritratto della voce gemella dietro i dati',
    copyLink: 'Copia il link',
    copyLinkHint: 'Copia un link che apre questa impronta vocale',
    openApp: 'Apri MercuryPitch',
    options: 'Opzioni',
    startOver: 'Ricomincia',
    saved:
      'La tua impronta vocale è conservata su questo dispositivo. Torna quando vuoi per vedere che cosa è\u00a0cambiato.',

    // ── The options of the picture ──
    optionsTitle: 'Opzioni della scheda',
    closeOptions: 'Chiudi le opzioni della scheda',
    trace: 'Linea della voce',
    traceHint: 'Il movimento della tua voce, disegnato sulla\u00a0scheda.',
    story: 'Formato storia',
    storyHint:
      'Una scheda verticale in 9:16, per le storie, invece di quella\u00a0quadrata.',
    twinTrace: 'Linea sul ritratto',
    twinTraceHint:
      'Senza la linea, il volto della tua voce gemella resta\u00a0libero.',
    twinData: 'Dati sul ritratto',
    twinDataHint:
      'Estensione, precisione e stabilità al posto della\u00a0didascalia.',
    copyCard: 'Copia l’immagine della scheda',

    // ── Free Sing ──
    freeSing: 'Canto libero',
    inUse: 'estensione\u00a0coperta',
    livesAround:
      'La tua voce gira intorno a {note} · zona\u00a0comoda: {notes}',
    breath: 'Fiato',
    style: 'Stile',
    vibrato: 'Vibrato',
    phrases: plural({
      one: '{n}\u00a0frase: di solito {median}\u00a0s, la più lunga {longest}\u00a0s.',
      many: '{n}\u00a0di frasi: di solito {median}\u00a0s, la più lunga {longest}\u00a0s.',
      other:
        '{n}\u00a0frasi: di solito {median}\u00a0s, la più lunga {longest}\u00a0s.',
    }),
    breathSays: select({
      solid: 'Il fiato ti sostiene\u00a0bene.',
      building: 'È una base su cui far crescere il\u00a0fiato.',
    }),
    styleSays: select({
      mover: 'La tua voce ama muoversi: sale e scende di\u00a0continuo.',
      sustainer: 'La tua voce ama le note tenute e ci resta\u00a0volentieri.',
      both: 'Nel tuo canto note tenute e movimento sono in\u00a0equilibrio.',
    }),
    vibratoFree: plural({
      one: '{rate}\u00a0Hz, ±{n}\u00a0cent sulla tua nota più lunga. È un pregio da tenersi\u00a0stretto.',
      many: '{rate}\u00a0Hz, ±{n}\u00a0di\u00a0cent sulla tua nota più lunga. È un pregio da tenersi\u00a0stretto.',
      other:
        '{rate}\u00a0Hz, ±{n}\u00a0cent sulla tua nota più lunga. È un pregio da tenersi\u00a0stretto.',
    }),
    shareMine: 'Condividi l’impronta\u00a0vocale',
    copy: 'Copia',
    copyHint: 'Copia l’immagine dell’impronta vocale negli appunti',
    singAgain: 'Canta di nuovo',
    notEnough: 'Si è sentito troppo\u00a0poco',
    quieterRoom:
      'Di solito basta un posto più silenzioso, o cantare un po’ più\u00a0forte.',
  } satisfies Translation<MirrorResultsMessages>,
  { sameAsEnglish: ['vibrato'] },
)
