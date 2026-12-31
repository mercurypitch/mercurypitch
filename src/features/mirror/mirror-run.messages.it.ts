// ============================================================
// Voice Mirror's tasks, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md,
// section 4.9). A task is `una prova`, and one of the four animated cards `una
// demo`, so the two counts never mix. The voice goes `verso l’acuto` and
// `verso il grave`: `Scorri verso l’alto` is what a phone says to a finger, and
// `Alza la voce` asks for it louder. A famous singer is `una celebre voce di
// tenore`, a man or a woman.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { MirrorRunMessages } from './mirror-run.messages'

export const MESSAGES = registerCatalog('i18n:mirror-run.it', {
  // ── The overview, before the first run ──
  overviewTitle: 'Tre piccole prove, un’impronta\u00a0vocale',
  overviewLede:
    'Guarda che cosa c’è da fare. In tutto si canta per circa un minuto, e ogni prova comincia quando lo dici\u00a0tu.',
  holdCard: 'Tieni una nota',
  matchCard: 'Ripeti la nota',
  overviewSays: select({
    'glide-down':
      'Poi torna giù, dalla nota più acuta alla più grave. La stessa sirena, al\u00a0contrario.',
    hold: 'Scegli una nota comoda e tienila stabile. Il cerchio si\u00a0stringe.',
    match:
      'Ascolta una nota, poi ripetila con la voce, in qualsiasi\u00a0ottava.',
  }),
  demo: 'Demo animata: {instruction}',
  showingStep: 'Demo {n} di {all}',
  letsGo: 'Iniziamo',
  back: 'Indietro',

  // ── The microphone ──
  quietAdvice:
    'Chiudi le altre app che forse usano il microfono, controlla nelle impostazioni del browser che l’accesso al microfono sia consentito, poi ripeti il\u00a0test.',

  // ── A task ──
  taskOf: 'Prova {n} di 3',
  task: select({
    'glide-up': 'Sali verso l’acuto',
    'glide-down': 'Scendi verso il\u00a0grave',
    hold: 'Tieni la nota',
    match: 'Ripeti la nota',
  }),
  says: select({
    'glide-up':
      'Fai scivolare la voce come una sirena, dalla tua nota più grave alla più acuta, senza\u00a0forzare.',
    'glide-down':
      'Ora torna giù, dalla nota più acuta alla più grave. La stessa sirena, al\u00a0contrario.',
    hold: 'Scegli una nota comoda e tienila stabile. Finché la tieni, il cerchio si\u00a0stringe.',
    match: 'Ascolta la nota, poi ripetila, in qualsiasi\u00a0ottava.',
  }),
  noteOf: 'Nota {n} di {all}',
  noteAgain:
    'Nota {n} di {all}. Non si è sentita nessuna nota. Ancora una\u00a0volta!',
  imReady: 'Inizia',
  countIn: select({
    breath: 'Prendi fiato.',
    first: 'Ecco la prima nota.',
    keep: 'Tieni a mente questa nota.',
  }),
  done: 'Ho finito',
  weKeep: 'Quello che hai già cantato conta.',

  // ── Free Sing ──
  freeTitle: 'Canto libero',
  freeSays:
    'Quello che vuoi, per 40\u00a0secondi, anche quello che canti sotto la doccia. Niente note da centrare, nessun giudizio: misuriamo che cosa fa davvero la tua\u00a0voce.',

  // ── The voice twin, after the second task ──
  twin: '{singer}: {who}, il tipo di voce a cui la tua estensione si sovrappone di più. Un’indicazione di massima, non un\u00a0giudizio.',
  twinNoType:
    '{singer}: una voce celebre, del tipo a cui la tua estensione si sovrappone di più. Un’indicazione di massima, non un\u00a0giudizio.',
  who: select({
    bass: 'una celebre voce di basso',
    'bass-baritone': 'una celebre voce di basso-\u2060baritono',
    baritone: 'una celebre voce di baritono',
    tenor: 'una celebre voce di tenore',
    alto: 'una celebre voce di contralto',
    'mezzo-soprano': 'una celebre voce di mezzosoprano',
    soprano: 'una celebre voce di soprano',
  }),
  addAccuracy: 'Misura la mia precisione',
  fiveNotes: 'Cinque note brevi da ripetere (circa\u00a0un\u00a0minuto).',
  copyLink: 'Copia un link alla mia voce\u00a0gemella',
} satisfies Translation<MirrorRunMessages>)
