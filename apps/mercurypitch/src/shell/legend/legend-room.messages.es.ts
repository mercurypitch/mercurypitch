// ============================================================
// The Legend room, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// Legend is a name with no article, feminine where a word has to agree with it:
// it is a melody. Founder is a name too, with no article and no gender. One go
// at a Legend is an `intento`, never a `toma`, and a note that is not lit is
// `sin iluminar`: nobody fails here.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LegendRoomMessages } from './legend-room.messages'

export const MESSAGES = registerCatalog('i18n:legend-room.es', {
  // ── The door, before it has a Legend to show ──
  loading: 'Cargando Legend',
  failedLead: 'No se ha podido cargar Legend.',
  failedRest: 'Comprueba la conexión y vuelve a intentarlo.',
  tryAgain: 'Reintentar',
  none: 'Ahora mismo no hay ninguna Legend abierta.',

  // ── The Legend that is running ──
  notesOn: plural({
    one: '{n} nota · {note}',
    many: '{n} de notas · {note}',
    other: '{n} notas · {note}',
  }),
  notesFromTo: plural({
    one: '{n} nota · de {low} a {high}',
    many: '{n} de notas · de {low} a {high}',
    other: '{n} notas · de {low} a {high}',
  }),
  poster: 'La melodía: {notes}',
  takesStillCount:
    'Se está cerrando: los intentos aún cuentan, pero por poco tiempo',
  hearLine: 'Escuchar la melodía',
  stopLine: 'Parar la melodía',
  hearOriginal: 'Escuchar el original',
  range: select({
    above:
      'Esta Legend está escrita por encima de tu rango de {voice}: una hazaña para otra voz. Cántala igualmente si te apetece: se puntúa tal como está escrita.',
    below:
      'Esta Legend está escrita por debajo de tu rango de {voice}: una hazaña para otra voz. Cántala igualmente si te apetece: se puntúa tal como está escrita.',
  }),

  asksFor: 'te pide',
  founderScore: 'Founder',
  yourBest: 'tu marca',

  sang: plural({
    one: '{n} cantante la ha cantado',
    many: '{n} de cantantes la han cantado',
    other: '{n} cantantes la han cantado',
  }),
  completed: plural({
    one: '{n} la ha completado',
    many: '{n} la han completado',
    other: '{n} la han completado',
  }),
  counts: '{sang}, {completed}',

  // ── The board ──
  board: 'Clasificación',
  founder: 'Founder',
  you: 'Tú',
  // The switch by its own words, as the Account screen has it.
  notRanked:
    'Tu mejor marca: {best}\u00a0%. No estás en la clasificación: para entrar, activa «Mostrar mi nombre en público» en Cuenta.',
  beatFounder: 'Has superado a Founder: tu mejor marca es un {best}\u00a0%',
  bestInTop: plural({
    one: 'Tu mejor marca: {best}\u00a0%, entre el {top}\u00a0% mejor de {n} cantante',
    many: 'Tu mejor marca: {best}\u00a0%, entre el {top}\u00a0% mejor de {n} de cantantes',
    other:
      'Tu mejor marca: {best}\u00a0%, entre el {top}\u00a0% mejor de {n} cantantes',
  }),

  // ── The past Legends ──
  // The name takes no plural, so the heading leaves it out.
  past: 'Las anteriores',
  closed: 'Cerrada',
  closedOn: 'Cerrada el {date}',
  podium: 'El podio de {title}',
  nameWithheld: 'Nombre oculto',

  // ── The two buttons, and what stands over them ──
  singIt: 'Cantarla',
  signInToSing: 'Iniciar sesión para cantarla',
  practice: 'Practicar',
  buttonsNote:
    '«Cantarla» lleva un intento a la clasificación; la práctica nunca se registra.',
  nowOnBoard:
    'Ya participas en la clasificación. Toca «Cantarla» para empezar.',
  savingLast: 'Guardando tu último intento',

  // ── The question before a first take for the board ──
  consentTitle: '¿La cantas para la clasificación?',
  consentBody:
    'Un intento para la clasificación pone el nombre de tu cuenta y tu puntuación en la clasificación pública de esta Legend, y los conserva en su podio una vez cerrada. Puedes desactivar «Mostrar mi nombre en público» en la pantalla Cuenta cuando quieras y, si lo haces, los podios anteriores ocultan tu nombre.',
  consentPractice:
    '¿Prefieres que no? Cántala como práctica: no se registra nada en la clasificación.',
  consentFailed: 'No se ha podido guardar. Vuelve a intentarlo.',
  // The Account screen's switch, word for word.
  consentYes: 'Mostrar mi nombre en público',
  consentNo: 'Practicar sin clasificación',
  consentLater: 'Ahora no',

  // ── The take ──
  // The chip has 33 characters, so a take for the board is named by the board
  // alone, beside its opposite, a practice.
  getReady: select({
    ranked: 'Clasificación · Prepárate',
    practice: 'Práctica · Prepárate',
  }),
  rankedLit: plural({
    one: 'Clasificación · {lit} de {n} nota',
    many: 'Clasificación · {lit} de {n} de notas',
    other: 'Clasificación · {lit} de {n} notas',
  }),
  practiceLit: plural({
    one: 'Práctica · {lit} de {n} nota',
    many: 'Práctica · {lit} de {n} de notas',
    other: 'Práctica · {lit} de {n} notas',
  }),
  lit: plural({
    one: '{lit} de {n} nota iluminada',
    many: '{lit} de {n} de notas iluminadas',
    other: '{lit} de {n} notas iluminadas',
  }),
  stage: '{title}: {lit}',
  stageNoTitle: 'Legend: {lit}',
  startsOn: 'Empieza en {note}. Canta cada nota cuando llegue a la línea.',
  singEach: 'Canta cada nota cuando llegue a la línea.',
  asWritten: 'Tal como está escrita, para todo el mundo',
  end: 'Terminar y puntuar',
  stop: 'Parar',
  micDenied:
    'El micrófono está desactivado para esta app. Permítelo en Ajustes y vuelve a intentarlo.',
  back: 'Volver a Legend',

  // ── The result ──
  practiceTake: 'Práctica',
  state: select({
    practice: 'Fuera de la clasificación',
    saving: 'Guardando',
    posted: 'Publicado',
    failed: 'Sin publicar',
  }),
  asks: 'Legend te pide un {target}\u00a0%.',
  asksReached: 'Legend te pide un {target}\u00a0%, y lo has alcanzado.',
  badge: 'Su insignia es tuya.',
  savingTake: 'Guardando tu intento',
  notSignedIn:
    'Inicia sesión para publicar tus puntuaciones en Legend: este intento no se ha registrado.',
  notPosted:
    'Tu puntuación no se ha publicado. Vuelve a cantar la melodía cuando quieras.',
  signIn: 'Iniciar sesión',
  practiceStays: 'La práctica no entra en la clasificación.',

  take: 'Tu intento: {lit}',
  takeMissed: 'Tu intento: {lit}, {misses}',
  missedOne: select({
    flat: '{note} sin iluminar, por debajo',
    sharp: '{note} sin iluminar, por encima',
    unsung: '{note} sin cantar',
    unsteady: '{note} sin iluminar, inestable',
  }),
  missedTwo: '{first}, {second}',
  missedMany: plural({
    one: '{n} sin iluminar: {first}, {second} y {more} más',
    many: '{n} sin iluminar: {first}, {second} y {more} más',
    other: '{n} sin iluminar: {first}, {second} y {more} más',
  }),
  missedNote: select({
    flat: '{note} por debajo',
    sharp: '{note} por encima',
    unsung: '{note} sin cantar',
    unsteady: '{note} inestable',
  }),

  merc: select({
    'beat-founder': 'La marca de Founder ya es tuya.',
    completed: 'Ya está en la clasificación.',
    attempted: 'En la clasificación. Cada intento te prepara para subir.',
  }),
} satisfies Translation<LegendRoomMessages>)
