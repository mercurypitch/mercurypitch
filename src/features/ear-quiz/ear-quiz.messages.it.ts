// ============================================================
// The Ear Quiz's words, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// A round is a `parte`, and in a match each is worth a `punto`: nobody wins a
// `parte`, which would be a role in a play. The quiz in a sentence is
// `il quiz`, and a piano step is `un semitono`, said once as `da un tasto del
// pianoforte a quello accanto`.
//
// The five ears are built like `una memoria da elefante`. Behind `da` stands no
// article, so `da batterista` is a man or a woman alike, and `accordatore` is
// the thing that shows a note as much as whoever tunes a piano. A bandleader
// would be a man, so that ear is an orchestra's.
//
// Whoever sent the link is `chi ti sfida`, a man or a woman alike (`chi sfida`
// alone is a saying). A line about that ear never opens with a verb that could
// be read as an order: `Ricorda` could, `Sente` and `Tiene a mente` cannot.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EarQuizMessages } from './ear-quiz.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-quiz.it',
  {
    brand: 'MercuryPitch',
    name: 'Ear Quiz',

    // ── The start ──
    title: 'Che orecchio hai?',
    lede: '26\u00a0suoni brevi, una domanda su ciascuno. Scopri se hai un orecchio da accordatore, da batterista o da\u00a0usignolo.',
    start: 'Inizia il quiz',
    practical:
      'Attiva l’audio, meglio in cuffia. Circa\u00a03\u00a0minuti, gratis, senza\u00a0account.',
    soundless:
      'Questo browser non può riprodurre i suoni del quiz. Prova con un altro\u00a0browser.',
    getsHarder:
      'Diventa sempre più difficile, finché non sbagli. Capita a\u00a0tutti.',
    apart: select({ whole: 'Un semitono', half: 'Mezzo semitono' }),
    apartBy: plural({
      one: '1/{n} di semitono',
      many: '1/{n} di semitono',
      other: '1/{n} di semitono',
    }),
    roundsTitle: 'Tre parti',
    roundName: select({
      tones: 'Due suoni',
      clicks: 'Sei clic',
      tune: 'Una melodia, due volte',
    }),
    roundAsks: select({
      tones: 'Qual è il più acuto?',
      clicks: 'Quale va fuori tempo?',
      tune: 'Quale nota è cambiata?',
    }),

    // ── The start, from somebody's link ──
    challengeTitle: 'Il tuo orecchio fa\u00a0di\u00a0meglio?',
    challengeLede:
      'Ecco l’orecchio di chi ti ha mandato il link. Fai lo stesso quiz: ognuna delle tre parti vale un punto, e vince chi ne fa di\u00a0più.',
    challengeStart: 'Accetta la sfida',

    // ── A round ──
    roundOf: 'Parte {n} di 3',
    questionOf: 'Domanda {n} di {all}',
    leave: 'Esci dal quiz',
    ready: select({
      tones: 'Due suoni. Tocca il più\u00a0acuto.',
      clicks:
        'Sei clic. Uno degli ultimi quattro è in anticipo o in\u00a0ritardo.',
      tune: 'Una melodia, poi la stessa con una nota\u00a0cambiata.',
    }),
    tuneFirst: 'Ecco la melodia.',
    tuneSecond: 'Eccola di nuovo, con una nota\u00a0cambiata.',
    ask: select({
      tones: 'Quale suono è più\u00a0acuto?',
      clicks: 'Quale degli ultimi quattro è fuori\u00a0tempo?',
      tune: 'Quale nota è\u00a0cambiata?',
    }),
    first: 'Il primo',
    second: 'Il secondo',
    clickPad: 'Clic {n}',
    notePad: 'Nota {n}',
    yourPick: 'La tua scelta',
    theAnswer: 'La soluzione',
    hearAgain: 'Riascolta',
    held: 'Non esce nessun suono. Tocca “Riascolta”.',

    rightTone: select({ first: 'Sì, il primo.', second: 'Sì, il secondo.' }),
    wrongTone: select({ first: 'Era il primo.', second: 'Era il secondo.' }),
    rightClick: 'Sì, il clic {n}.',
    wrongClick: 'Era il clic {n}.',
    rightNote: 'Sì, la nota {n}.',
    wrongNote: 'Era la nota {n}.',
    higherBy: select({
      exact:
        'Di un semitono: da un tasto del pianoforte a quello\u00a0accanto.',
      one: 'Di circa un semitono.',
      two: 'Di circa due semitoni.',
      half: 'Di circa mezzo semitono.',
    }),
    higherByPart: plural({
      one: 'Di circa 1/{n} di semitono.',
      many: 'Di circa 1/{n} di semitono.',
      other: 'Di circa 1/{n} di semitono.',
    }),
    clickCame: select({
      early: 'Era in anticipo di {ms}\u00a0ms.',
      late: 'Era in ritardo di {ms}\u00a0ms.',
    }),
    noteWent: select({ up: 'È salita.', down: 'È scesa.' }),
    streak: '{n} di fila',
    firstMiss: 'Il primo errore capita a\u00a0tutti.',

    // ── A reading ──
    readingName: select({
      tones: 'Altezza dei suoni',
      clicks: 'Ritmo',
      tune: 'Melodie',
    }),
    cents: plural({
      one: '{n}\u00a0cent',
      many: '{n}\u00a0di cent',
      other: '{n}\u00a0cent',
    }),
    ms: '{n}\u00a0ms',
    notes: plural({
      one: '{n}\u00a0nota',
      many: '{n}\u00a0di note',
      other: '{n}\u00a0note',
    }),
    noTune: 'Meno di 3\u00a0note',
    noTuneOf: 'meno di 3\u00a0note',
    about: 'Circa {value}',
    orMore: '{value} o più',
    band: select({
      tones:
        'Molto probabilmente tra {low} e {high}. Un\u00a0semitono, da un tasto del pianoforte a quello accanto, vale 100\u00a0cent.',
      clicks:
        'Molto probabilmente tra {low} e {high}. Un\u00a0fotogramma al cinema dura 42\u00a0ms.',
    }),
    bandOrMore: select({
      tones:
        'Molto probabilmente {low} o più. Un\u00a0semitono, da un tasto del pianoforte a quello accanto, vale 100\u00a0cent.',
      clicks:
        'Molto probabilmente {low} o più. Un\u00a0fotogramma al cinema dura 42\u00a0ms.',
    }),
    easy: select({ tones: 'Distanza ampia', clicks: 'Scarto ampio' }),
    hard: select({ tones: 'Distanza minima', clicks: 'Scarto minimo' }),
    pitchYou: plural({
      one: 'Senti la differenza già a\u00a01/{n} di semitono',
      many: 'Senti la differenza già a\u00a01/{n} di semitono',
      other: 'Senti la differenza già a\u00a01/{n} di semitono',
    }),
    pitchThey: plural({
      one: 'Sente la differenza già a\u00a01/{n} di semitono',
      many: 'Sente la differenza già a\u00a01/{n} di semitono',
      other: 'Sente la differenza già a\u00a01/{n} di semitono',
    }),
    pitchWideYou: select({
      half: 'Senti la differenza già a mezzo\u00a0semitono',
      whole: 'Senti la differenza a partire da circa un\u00a0semitono',
      wider: 'Senti la differenza oltre un\u00a0semitono',
    }),
    pitchWideThey: select({
      half: 'Sente la differenza già a mezzo\u00a0semitono',
      whole: 'Sente la differenza a partire da circa un\u00a0semitono',
      wider: 'Sente la differenza oltre un\u00a0semitono',
    }),
    timingYou: plural({
      one: 'Senti quando un clic è fuori tempo di {n}\u00a0millesimo di\u00a0secondo',
      many: 'Senti quando un clic è fuori tempo di {n}\u00a0di millesimi di\u00a0secondo',
      other:
        'Senti quando un clic è fuori tempo di {n}\u00a0millesimi di\u00a0secondo',
    }),
    timingThey: plural({
      one: 'Sente quando un clic è fuori tempo di {n}\u00a0millesimo di\u00a0secondo',
      many: 'Sente quando un clic è fuori tempo di {n}\u00a0di millesimi di\u00a0secondo',
      other:
        'Sente quando un clic è fuori tempo di {n}\u00a0millesimi di\u00a0secondo',
    }),
    timingFarYou: 'Senti quando un clic è molto fuori\u00a0tempo',
    timingFarThey: 'Sente quando un clic è molto fuori\u00a0tempo',
    tuneYou: 'Ricordi una melodia lunga\u00a0come {song}',
    tuneThey: 'Tiene a mente una melodia lunga\u00a0come {song}',
    noTuneYou: 'Una melodia di tre\u00a0note per ora ti\u00a0sfugge',
    noTuneThey: 'Non tiene ancora a mente una melodia di tre\u00a0note',
    song: select({
      '3': '“Din, don, dan”',
      '4': '“Fra Martino”',
      '5': '“Stella, stellina”',
      '6': '“Giro, giro tondo”',
      '7': '“Tu scendi dalle stelle”',
      '8': '“La bella lavanderina”',
      '9': '“È arrivato l’ambasciatore”',
    }),
    you: 'Tu: {value}',
    them: 'Chi ti sfida: {value}',
    roundWon: select({
      you: 'Punto a te',
      them: 'Punto perso',
      even: 'Pari',
    }),

    // ── Between rounds ──
    nextUp: select({
      clicks:
        'Ora ascolta sei clic. Uno degli ultimi quattro è in anticipo o in\u00a0ritardo.',
      tune: 'Ultima parte. Senti una melodia due volte, e la seconda volta una nota è\u00a0cambiata.',
    }),
    startRound: 'Inizia la parte {n}',

    // ── The result ──
    earName: select({
      tuner: 'Un orecchio\nda accordatore',
      drummer: 'Un orecchio\nda batterista',
      mockingbird: 'Un orecchio\nda usignolo',
      bandleader: 'Un orecchio\nda orchestra',
      cat: 'Un orecchio\nda gatto',
    }),
    cardName: select({
      tuner: 'Un orecchio da accordatore',
      drummer: 'Un orecchio da batterista',
      mockingbird: 'Un orecchio da usignolo',
      bandleader: 'Un orecchio da orchestra',
      cat: 'Un orecchio da gatto',
    }),
    earWhy: select({
      tuner:
        'Il tuo punto forte: l’altezza dei suoni. Ti accorgi anche di una sola corda\u00a0scordata.',
      drummer:
        'Il tuo punto forte: il ritmo. Appena la band accelera, te ne\u00a0accorgi.',
      mockingbird:
        'Il tuo punto forte: le melodie. Ti basta un ascolto, e il ritornello ti resta in\u00a0testa.',
      bandleader:
        'Altezza dei suoni, ritmo e melodie: tutto allo stesso livello. Senti tutti gli strumenti nello stesso\u00a0momento.',
      cat: 'Tutte e tre le parti si sono fatte subito difficili. Anche i gatti sentono tutto, e fanno finta di\u00a0niente.',
    }),
    match: select({
      win: 'Vinci {you}\u00a0a\u00a0{them}.',
      lose: 'Vince chi ti\u00a0sfida, {them}\u00a0a\u00a0{you}.',
      draw: 'Pareggio, {you}\u00a0a\u00a0{them}.',
    }),
    rematch:
      'È stata una sfida combattuta. La rivincita potrebbe finire\u00a0diversamente.',
    cardAlt: 'La tua scheda, con i tuoi tre risultati.',
    share: 'Condividi',
    copyLink: 'Copia il link',
    linkDoes: 'Chi apre il tuo link gioca contro il\u00a0tuo\u00a0orecchio.',
    linkCopied: 'Link copiato. Mandalo a qualcuno che ha\u00a0orecchio.',
    linkFailed: 'Questo browser non ha lasciato copiare il link. Eccolo:',
    playAgain: 'Rifai il quiz',
    shareTitle: 'Il mio orecchio',
    shareTones: plural({
      one: 'Distinguo due note a 1/{n} di semitono l’una dall’altra. Il tuo orecchio fa di meglio? {link}',
      many: 'Distinguo due note a 1/{n} di semitono l’una dall’altra. Il tuo orecchio fa di meglio? {link}',
      other:
        'Distinguo due note a 1/{n} di semitono l’una dall’altra. Il tuo orecchio fa di meglio? {link}',
    }),
    shareClicks: plural({
      one: 'Sento quando un clic è fuori tempo di {n}\u00a0millesimo di secondo. Il tuo orecchio fa di meglio? {link}',
      many: 'Sento quando un clic è fuori tempo di {n}\u00a0di millesimi di secondo. Il tuo orecchio fa di meglio? {link}',
      other:
        'Sento quando un clic è fuori tempo di {n}\u00a0millesimi di secondo. Il tuo orecchio fa di meglio? {link}',
    }),
    shareTune: plural({
      one: 'Ho trovato la nota cambiata in una melodia di {n}\u00a0nota. Il tuo orecchio fa di meglio? {link}',
      many: 'Ho trovato la nota cambiata in una melodia di {n}\u00a0di note. Il tuo orecchio fa di meglio? {link}',
      other:
        'Ho trovato la nota cambiata in una melodia di {n}\u00a0note. Il tuo orecchio fa di meglio? {link}',
    }),
    shareCat:
      'Ho un orecchio da gatto: ha sentito tutto e ha fatto finta di niente. Il tuo fa di meglio? {link}',

    // ── The way into the app ──
    labTitle: select({
      tones: 'La\u00a0parte\u00a0più\u00a0dura: l’altezza dei\u00a0suoni',
      clicks: 'La\u00a0parte\u00a0più\u00a0dura: il\u00a0ritmo',
      tune: 'La\u00a0parte\u00a0più\u00a0dura: le\u00a0melodie',
    }),
    labStart: select({
      tones: 'Comincia dall’altezza dei\u00a0suoni',
      clicks: 'Comincia dal ritmo',
      tune: 'Comincia dalle melodie',
    }),
    labBody: select({
      tones:
        'L’Ear Lab ti fa la stessa domanda, in sessioni di circa un minuto, e conserva ogni risultato. Gratis, senza\u00a0account.',
      clicks:
        'L’Ear Lab ti fa sentire gli stessi sei clic, in sessioni di circa un minuto, e conserva ogni risultato. Gratis, senza\u00a0account.',
      tune: 'L’Ear Lab ti fa sentire melodie da ripetere nota per nota, in sessioni di circa un minuto, e conserva ogni risultato. Gratis, senza\u00a0account.',
    }),
    openDrill: select({
      tones: 'Allenati con due suoni',
      clicks: 'Allenati con sei clic',
      tune: 'Allenati con le melodie',
    }),
    openLab: 'Vedi tutto l’Ear Lab',

    // ── The card ──
    cardBrand: 'MercuryPitch Ear Quiz',
    cardWhy: select({
      tuner: 'Si accorge anche di una sola corda scordata.',
      drummer: 'Si accorge subito se la band accelera.',
      mockingbird: 'Dopo un ascolto ha già il ritornello in testa.',
      bandleader: 'Sente tutti gli strumenti nello stesso momento.',
      cat: 'Sente tutto e fa finta di niente.',
    }),
    cardWon: 'Sfida vinta, {you} a {them}',
    cardAsk: 'E il tuo?',
  } satisfies Translation<EarQuizMessages>,
  { sameAsEnglish: ['brand', 'name', 'cardBrand'] },
)
