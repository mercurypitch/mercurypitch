// ============================================================
// A station's sheet, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A drill says what it asks with an infinitive (`Nommer le degré`) or in a few
// words without a verb: a question without its mark would look like a slip of
// the pen. A drill's name in a sentence stands in « », since `D’un cheveu` and
// `Maison` are words of their own.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { StationSheetMessages } from './station-sheet.messages'

export const MESSAGES = registerCatalog('i18n:ear-station-sheet.fr', {
  // ── What a station measures, under its name ──
  measures: select({
    resolution: 'La plus petite différence que ton oreille entend\u00a0encore.',
    function:
      'Où se place une note dans sa tonalité, et où elle veut\u00a0aller.',
    shape: 'La distance et la direction entre les\u00a0notes.',
    colour:
      'Comment sonnent les accords, seuls ou à la suite, et ce que fait un\u00a0mix.',
    time: 'Où tombent les temps, et avec quelle\u00a0régularité.',
    wild: 'La même écoute, sur les chansons que tu\u00a0chantes.',
  }),

  // ── Merc's line ──
  line: select({
    resolution:
      '«\u00a0D’un cheveu\u00a0» est la règle la plus fine de l’établi. Commence par\u00a0là.',
    function:
      '«\u00a0Maison\u00a0» te sert dans les vraies chansons. Commence par\u00a0là.',
    shape:
      '«\u00a0Saut\u00a0» nomme la distance, «\u00a0Contour\u00a0» seulement le\u00a0sens.',
    // The drill's name is a plural, and what it plays is one.
    colour:
      '«\u00a0Accords\u00a0» en joue un à la fois\u00a0; «\u00a0Cadence\u00a0», quelques-\u2060uns à la suite. «\u00a0Mixage\u00a0» prend une des chansons\u00a0d’exemple.',
    time: '«\u00a0Pulsation\u00a0» et «\u00a0Déchiffrage\u00a0» te font taper le rythme. Les autres, c’est de l’écoute\u00a0pure.',
    wild: 'Les chansons d’exemple, analysées pour trouver les notes où ta voix se\u00a0pose.',
  }),

  // ── Tap, or sing or play ──
  answerBy: 'Comment répondre',
  takeVoice: select({
    one: 'À la voix aussi\u00a0: {drills}.',
    more: 'À la voix aussi\u00a0: {drills}.',
  }),
  stayTapped: select({
    one: 'Seulement sur les touches\u00a0: {drills}.',
    more: 'Seulement sur les touches\u00a0: {drills}.',
  }),

  // ── The rows ──
  // Short: on a phone 320 px wide a row leaves a task about 80 px.
  instruments: 'Exercices',
  task: select({
    hairline: 'Trouver le son le plus\u00a0aigu',
    'beat-hunt': 'Trouver les battements',
    home: 'Nommer le degré',
    gravity: 'Nommer une des douze notes',
    'the-pull': 'Trouver la note la plus attirée',
    cadence: 'Nommer la suite d’accords',
    bassline: 'Reproduire les fondamentales dans l’ordre',
    'the-grid': 'Trouver le clic décalé',
    drift: 'Tempo stable, accéléré ou ralenti',
    pulse: 'Reproduire le rythme',
    chart: 'Taper à vue une mesure écrite',
    subdivide: 'Nommer la métrique',
    leap: 'Nommer l’intervalle',
    contour: 'Haut, bas ou pareil',
    echo: 'Reproduire la phrase',
    span: 'Combien de notes tu\u00a0retiens',
    stack: 'Nommer le type d’accord',
    'desk-colour': 'La table de mixage, sur une chanson',
  }),
  sungTask: select({
    echo: 'Reprendre la phrase en chantant',
    home: 'Chanter le degré',
  }),
  // `{task}` opens with a capital, so it stands in a sentence of its own.
  rowStarts: 'Lancer «\u00a0{drill}\u00a0». {task}. {reading}.',
  rowStartsSung: 'Lancer «\u00a0{drill}\u00a0», à la voix. {task}. {reading}.',
  rowSays: select({
    rating: 'Cote {reading}',
    ratingSettling: 'Cote {reading}, provisoire',
    readingSettling: '{reading}, provisoire',
  }),

  // ── The Field Book, on Wild's sheet ──
  noSongs: 'Aucune chanson pour l’instant.',
  openKaraoke: 'Ouvrir la salle Karaoke',
  yourSongs: 'Tes chansons',
} satisfies Translation<StationSheetMessages>)
