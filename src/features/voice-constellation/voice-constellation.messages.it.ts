// ============================================================
// Voice Constellation, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
//
// A famous singer is a `voce celebre`, never a Legend. A name (`{name}`) and
// the voice types (`{voices}`) stand after a colon, so that nothing before
// them changes with their first letter, and a day does too: `il` would be
// wrong before 8 and 11.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { VoiceConstellationMessages } from './voice-constellation.messages'

export const MESSAGES = registerCatalog('i18n:constellation.it', {
  // ── The top of the page ──
  journey: 'Le tue impronte vocali\u00a0conservate',
  title: 'Guarda dov’è arrivata la tua voce',
  lede: 'Ogni impronta vocale può svelare una voce celebre vicina alla tua. La tua ultima voce gemella ora brilla, e le precedenti restano svelate. Tutte le altre, qui, sono ancora un\u00a0mistero.',

  // ── The panel under it: where the voice is now ──
  status: 'Lo stato della tua costellazione',
  latest: 'Ultima impronta vocale',
  noMatch: 'Ancora nessuna voce\u00a0gemella',
  rangeStory: plural({
    one: 'La tua ultima estensione misurata ({range}) si sovrappone a questo tipo di voce: {voices}. È un riferimento generale per esplorare, non una diagnosi né una\u00a0classifica.',
    many: 'La tua ultima estensione misurata ({range}) si sovrappone a questi tipi di voce: {voices}. Sono riferimenti generali per esplorare, non una diagnosi né una\u00a0classifica.',
    other:
      'La tua ultima estensione misurata ({range}) si sovrappone a questi tipi di voce: {voices}. Sono riferimenti generali per esplorare, non una diagnosi né una\u00a0classifica.',
  }),
  rangeNone:
    'I tipi di voce qui sotto sono riferimenti generali per esplorare, non una diagnosi né una\u00a0classifica.',
  savedMatches: plural({
    one: 'voce gemella conservata',
    many: 'di voci gemelle conservate',
    other: 'voci gemelle conservate',
  }),
  waiting: select({
    loading: 'Verifica della cronologia…',
    error: 'Cronologia non disponibile',
  }),
  waitingText: select({
    loading:
      'I ritratti che hai svelato compariranno quando la cronologia di questo account sarà\u00a0pronta.',
    error:
      'Nessun ritratto si svela finché la cronologia non si può\u00a0verificare.',
  }),

  // ── Notices over the map ──
  restoring: 'Caricamento delle tue voci\u00a0gemelle…',
  failedLead: 'Le tue voci gemelle non si sono\u00a0caricate.',
  failedText:
    'La costellazione è ancora qui, tutta intera. Ogni ritratto resta nascosto finché la tua cronologia non sarà\u00a0disponibile.',
  tryAgain: 'Riprova',
  emptyLead: 'La tua costellazione ti\u00a0aspetta.',
  emptyText:
    'Misura la tua voce in Voice\u00a0Mirror per svelare la tua prima voce\u00a0gemella.',
  makeVoiceprint: 'Crea un’impronta vocale',

  // ── The map ──
  lowToHigh: 'Dal grave all’acuto',
  map: 'La tua costellazione di\u00a0voci',
  mapKey: 'Il significato dei colori',
  // Each is a `voce gemella`.
  key: select({ current: 'Attuale', past: 'Passata', mystery: 'Mistero' }),
  bandRange: '{range} · a titolo indicativo',

  // ── A singer's card on the map ──
  // `Voce gemella passata` is wider than the pill.
  state: select({
    current: 'Voce gemella',
    past: 'Gemella passata',
    unmatched: 'Ritratto misterioso',
    loading: 'Verifica…',
    error: 'Non disponibile',
  }),
  portrait: select({
    current: '{name}, voce gemella attuale',
    past: '{name}, voce gemella passata',
  }),
  matched: 'Svelato: {date}',
  hidden: select({
    unmatched: 'Si svela con un risultato di Voice\u00a0Mirror.',
    loading: 'Verifica delle tue voci gemelle.',
    error: 'Cronologia non disponibile.',
  }),
  openPortrait: 'Apri i dettagli del ritratto: {name}',

  // ── A portrait's details, over the page ──
  caricature:
    'Caricatura disegnata nel cielo stellato di Mercury Pitch: {name}',
  closeDetails: 'Chiudi i dettagli del ritratto',
  matchStory: select({
    current: 'È la tua ultima voce gemella, trovata da Voice\u00a0Mirror.',
    past: 'Questo ritratto resta svelato grazie a un risultato precedente di Voice\u00a0Mirror.',
  }),
  neighborhood: 'Famiglia di voci',
  referenceRange: 'Estensione di riferimento',
  broadGuide: 'A titolo indicativo',
  revealed: 'Svelato',
  placed:
    'Mercury Pitch colloca questa voce celebre in una famiglia ampia: {voice}. Il tipo di voce è un riferimento per gioco, non l’estensione misurata di questa\u00a0voce.',
  browse: 'Sfoglia i ritratti svelati',
  previous: 'Precedente',
  position: plural({
    one: 'Ritratto {position} di\u00a0{n}',
    many: 'Ritratto {position} di\u00a0{n}',
    other: 'Ritratto {position} di\u00a0{n}',
  }),
  next: 'Successivo',
  makeAnother: 'Crea un’altra impronta vocale',
  openingMirror: 'Apertura di Voice\u00a0Mirror…',

  // ── Matches with a singer the map no longer has ──
  olderEyebrow: 'Fuori da questa edizione',
  older: 'Voci gemelle di edizioni\u00a0precedenti',
  olderText: plural({
    one: 'Questi nomi fanno parte della tua cronologia, ma non dell’edizione attuale, che ha {n}\u00a0voce\u00a0celebre.',
    many: 'Questi nomi fanno parte della tua cronologia, ma non dell’edizione attuale, che ha {n}\u00a0di voci\u00a0celebri.',
    other:
      'Questi nomi fanno parte della tua cronologia, ma non dell’edizione attuale, che ha {n}\u00a0voci\u00a0celebri.',
  }),
  olderState: select({
    current: 'Voce gemella attuale',
    past: 'Voce gemella passata',
  }),

  // ── The gallery on the website, where every portrait is open ──
  galleryEyebrow: 'La galleria pubblica delle voci\u00a0celebri',
  gallery: 'Vuoi vedere i volti ancora\u00a0nell’ombra?',
  galleryText:
    'Esplora tutti i ritratti e scopri come Voice\u00a0Mirror trasforma un’estensione misurata in un riferimento per\u00a0gioco.',
  galleryLink: 'Vedi tutta la galleria',
  privacy:
    'I ritratti misteriosi non vengono caricati in questa pagina. A decidere che cosa si svela è la tua cronologia di Voice\u00a0Mirror, non una nuova\u00a0ipotesi.',
} satisfies Translation<VoiceConstellationMessages>)
