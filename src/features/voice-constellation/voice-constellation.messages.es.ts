// ============================================================
// Voice Constellation, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A famous singer is `una gran voz`, and a saved match `una voz gemela`,
// feminine whoever the singer is. A portrait is `descubierto`, never
// `desbloqueado`: nothing here is won or paid for.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { VoiceConstellationMessages } from './voice-constellation.messages'

export const MESSAGES = registerCatalog('i18n:constellation.es', {
  // ── The top of the page ──
  journey: 'El recorrido de tu voz',
  title: 'Mira adónde ha llegado tu voz',
  lede: 'Cada huella vocal puede descubrirte una gran voz. Tu última voz gemela guardada brilla ahora, y las anteriores se quedan en tu recorrido. Aquí, las demás siguen siendo un misterio.',

  // ── The panel under it: where the voice is now ──
  status: 'Tu constelación hoy',
  latest: 'Última huella vocal',
  noMatch: 'Ninguna voz gemela registrada',
  rangeStory: plural({
    one: 'Tu último rango medido, {range}, coincide en parte con el tipo de voz {voices}. Es una guía orientativa, no un diagnóstico ni una clasificación.',
    many: 'Tu último rango medido, {range}, coincide en parte con los tipos de voz {voices}. Son guías orientativas, no un diagnóstico ni una clasificación.',
    other:
      'Tu último rango medido, {range}, coincide en parte con los tipos de voz {voices}. Son guías orientativas, no un diagnóstico ni una clasificación.',
  }),
  rangeNone:
    'Los tipos de voz del mapa son guías orientativas, no un diagnóstico ni una clasificación.',
  savedMatches: plural({
    one: 'voz gemela guardada',
    many: 'de voces gemelas guardadas',
    other: 'voces gemelas guardadas',
  }),
  waiting: select({
    loading: 'Comprobando el historial guardado…',
    error: 'Historial no disponible',
  }),
  waitingText: select({
    loading:
      'Los retratos que has descubierto aparecerán cuando el historial de esta cuenta esté listo.',
    error:
      'No se muestra ningún retrato mientras no se pueda comprobar el historial guardado.',
  }),

  // ── Notices over the map ──
  restoring: 'Recuperando tus voces gemelas guardadas…',
  failedLead: 'No se han podido cargar tus voces gemelas guardadas.',
  failedText:
    'El mapa entero sigue aquí, con todos los retratos ocultos hasta que tu historial esté disponible.',
  tryAgain: 'Reintentar',
  emptyLead: 'Tu constelación te espera.',
  emptyText:
    'Haz una lectura de Voice Mirror para descubrir tu primera voz gemela.',
  makeVoiceprint: 'Crear una huella vocal',

  // ── The map ──
  lowToHigh: 'De grave a agudo',
  map: 'Tu constelación de voces',
  mapKey: 'Los colores del mapa',
  key: select({ current: 'Actual', past: 'Anterior', mystery: 'Misterio' }),
  bandRange: '{range} · guía orientativa',

  // ── A singer's card on the map ──
  state: select({
    current: 'Voz gemela actual',
    past: 'Voz gemela anterior',
    unmatched: 'Retrato misterioso',
    loading: 'Comprobando',
    error: 'No disponible',
  }),
  portrait: select({
    current: '{name}, tu voz gemela actual',
    past: '{name}, una voz gemela anterior',
  }),
  matched: 'Hallada el {date}',
  hidden: select({
    unmatched: 'Se descubre con una lectura guardada de Voice Mirror.',
    loading: 'Comprobando tus voces gemelas guardadas.',
    error: 'El historial guardado no está disponible.',
  }),
  openPortrait: 'Abrir los detalles del retrato de {name}',

  // ── A portrait's details, over the page ──
  caricature:
    'Caricatura ilustrada de {name} al estilo del cielo estrellado de Mercury Pitch',
  closeDetails: 'Cerrar los detalles del retrato',
  matchStory: select({
    current: 'Es tu última voz gemela guardada de Voice Mirror.',
    past: 'Este retrato sigue a la vista gracias a una lectura anterior de Voice Mirror.',
  }),
  neighborhood: 'Zona de voz',
  referenceRange: 'Rango de referencia',
  broadGuide: 'Guía orientativa',
  revealed: 'Fecha del hallazgo',
  placed:
    'Mercury Pitch sitúa esta gran voz en la amplia zona de {voice}. El tipo de voz es una referencia con la que jugar, no un rango medido.',
  browse: 'Recorrer los retratos descubiertos',
  previous: 'Anterior',
  position: plural({
    one: '{position} de {n} retrato',
    many: '{position} de {n} de retratos',
    other: '{position} de {n} retratos',
  }),
  next: 'Siguiente',
  makeAnother: 'Crear otra huella vocal',
  openingMirror: 'Abriendo Voice Mirror…',

  // ── Matches with a singer the map no longer has ──
  olderEyebrow: 'Guardadas de otras ediciones',
  older: 'Voces gemelas de ediciones anteriores',
  olderText: plural({
    one: 'Estos nombres forman parte de tu historial guardado, pero no están en el mapa actual de {n} gran voz.',
    many: 'Estos nombres forman parte de tu historial guardado, pero no están en el mapa actual de {n} de grandes voces.',
    other:
      'Estos nombres forman parte de tu historial guardado, pero no están en el mapa actual de {n} grandes voces.',
  }),
  olderState: select({
    current: 'Tu voz gemela actual',
    past: 'Una voz gemela anterior',
  }),

  // ── The gallery on the website, where every portrait is open ──
  galleryEyebrow: 'La galería pública de grandes voces',
  gallery: '¿Te intrigan los rostros que siguen en sombra?',
  galleryText:
    'Explora la colección completa de retratos y descubre cómo convierte Voice Mirror un rango medido en una referencia con la que jugar.',
  galleryLink: 'Ver la galería completa',
  privacy:
    'Los retratos por descubrir no se cargan en esta vista. Lo que se muestra lo decide tu historial guardado de Voice Mirror, no una nueva suposición.',
} satisfies Translation<VoiceConstellationMessages>)
