// ============================================================
// The party on a TV, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { PartyMessages } from './party.messages'

export const MESSAGES = registerCatalog('i18n:party.es', {
  onTheTv: 'Abre en el televisor',
  codeLabel: 'Código del televisor',
  nameLabel: 'Tu nombre',
  join: 'Entrar',
  joining: 'Entrando…',
  badCode: 'El código de una fiesta tiene 8 letras y cifras, como ABCD-2345.',
  noParty:
    'No hay ninguna fiesta con ese código. Mira el código en el televisor.',
  unreachable:
    'No se puede llegar a la fiesta. Comprueba la conexión e inténtalo de nuevo.',
  partyFull: 'Esta fiesta está llena.',
  partyOver: 'Esta fiesta ha terminado.',
  tvConnected: 'Televisor conectado',
  tvOffline: 'Televisor sin conexión',
  tvBehind: 'El televisor muestra otra cosa. Vuelve a la fiesta en él.',
  reconnecting: 'Conectando de nuevo…',
  nowSinging: 'Cantando ahora',
  youAreOn: 'Es tu turno',
  paused: 'En pausa',
  waitingForOk: 'Pulsa OK en el mando del televisor',
  justSung: 'Recién cantada',
  stageFree: 'El escenario está libre',
  pause: 'Pausa',
  resume: 'Seguir',
  skip: 'Omitir',
  skipAsk: '¿Omitir esta canción?',
  nextSong: 'Siguiente canción',
  onTv: 'En el televisor',
  onTvShort: 'En la TV:',
  layoutBoth: 'Los dos',
  layoutLyrics: 'Letra grande',
  layoutPitch: 'Tono grande',
  thisSongOnly: 'Solo en esta canción',
  keepForAll: 'Para todas las canciones',
  originalSinger: 'Voz original',
  levelMusic: 'Música',
  levelSinger: 'Voz',
  singerLevel: 'Voz original respecto a la música',
  singHere: select({
    phone: 'Canta con este teléfono',
    iPad: 'Canta con este iPad',
    tablet: 'Canta con esta tableta',
  }),
  micJoining: 'Conectando con el televisor',
  micOn: 'Micrófono encendido',
  micNotAllowed:
    'Mercury Pitch no tiene permiso para usar el micrófono. Actívalo en Ajustes.',
  micBusy: 'Otra app está usando el micrófono.',
  micNone: 'No se ha encontrado ningún micrófono.',
  micAway: 'El micrófono se ha apagado mientras estabas en otra app.',
  micFailed: 'El micrófono no se ha encendido. Inténtalo de nuevo.',
  micNoTv:
    'El televisor no oye este micrófono. Conecta los dos a la misma wifi.',
  upNext: 'A continuación',
  noSongsWaiting: 'No hay canciones en cola',
  addSong: 'Añadir una canción',
  moreFor: 'Más opciones: {title}',
  playNext: 'Cantar a continuación',
  moveUp: 'Subir',
  moveDown: 'Bajar',
  remove: 'Quitar',
  packing: 'Preparándola, {percent}\u00a0%',
  sending: 'Enviándola al televisor, {percent}\u00a0%',
  waitingForTv: 'Esperando al televisor',
  tvIsFull: 'El televisor está lleno. Recibirá esta canción cuando haya sitio.',
  songGone: 'Ya no está entre tus canciones',
  tvQuiet: 'El televisor no ha respondido.',
  tvApart:
    'El televisor está en otra red. Conecta los dos a la misma, sin VPN.',
  tvFenced:
    'Esta wifi separa los dispositivos, como muchas wifis de invitados. Prueba con otra.',
  tvUnreached:
    'No se puede llegar al televisor. Conecta los dos a la misma wifi, sin VPN.',
  songBroke: 'La canción se ha cortado por el camino. Deja la app abierta.',
  tryAgain: 'Reintentar',
  yourSongs: 'Tus canciones',
  exampleSongs: 'Ejemplos',
  noLyrics: 'Sin letra',
  noSongsHere: select({
    phone: 'Aún no hay canciones tuyas en este teléfono',
    iPad: 'Aún no hay canciones tuyas en este iPad',
    tablet: 'Aún no hay canciones tuyas en esta tableta',
  }),
  songNotReady: 'No se ha podido preparar esa canción.',
  queueFull:
    'La cola está llena. Añade tu canción cuando hayan sonado algunas.',
  guestLimit: plural({
    one: 'Tienes {n} canción en cola. Añade otra cuando haya sonado.',
    many: 'Tienes {n} canciones en cola. Añade otra cuando haya sonado una.',
    other: 'Tienes {n} canciones en cola. Añade otra cuando haya sonado una.',
  }),
  duplicate: 'Esa canción ya está en la cola.',
  songTooBig: 'Esa canción es demasiado larga para enviarla al televisor.',
  noReceiver: 'Este televisor no puede recibir canciones de los teléfonos.',
  tooFast: 'Demasiado rápido. Espera un momento e inténtalo de nuevo.',
  notAdded: 'La canción no se ha añadido. Inténtalo de nuevo.',
  whoIsIn: 'En la fiesta',
  you: 'Tú',
  host: 'Anfitrión',
  away: 'Ausente',
  endParty: 'Terminar la fiesta',
  endAsk: '¿Terminar la fiesta?',
  endBody: 'Termina para todo el mundo, también en el televisor.',
  leaveParty: 'Salir de la fiesta',
} satisfies Translation<PartyMessages>)
