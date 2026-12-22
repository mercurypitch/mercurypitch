// ============================================================
// The More sheet, in Spanish (es-ES): its groups, its rows, their lines
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// `Sesión de {name}` leaves the name 27 characters of the line's 37, where
// `Has iniciado sesión como {name}` leaves it 12.

import type { Translation } from '@/lib/i18n/copy'
import { ordinal, plural, registerCatalog } from '@/lib/i18n/copy'
import type { MoreMessages } from './more.messages'

export const MESSAGES = registerCatalog(
  'i18n:more.es',
  {
    title: 'Más',

    // ── The three groups' headings ──
    rooms: 'Salas',
    together: 'Juntos',
    you: 'Tú',

    // ── The rows' names ──
    karaoke: 'Karaoke',
    piano: 'Piano',
    guitar: 'Guitarra',
    leagues: 'Ligas',
    legend: 'Legend',
    account: 'Cuenta',
    settings: 'Ajustes',
    new: 'Novedad',

    // ── Karaoke's line ──
    karaokeOnTheirWay: plural({
      one: '{n} canción en camino',
      many: '{n} de canciones en camino',
      other: '{n} canciones en camino',
    }),
    karaokeNew: plural({
      one: '{n} canción nueva por cantar',
      many: '{n} de canciones nuevas por cantar',
      other: '{n} canciones nuevas por cantar',
    }),
    karaokeReady: plural({
      one: '{n} canción lista',
      many: '{n} de canciones listas',
      other: '{n} canciones listas',
    }),
    karaokeIdle: 'Canta siguiendo la letra',

    // ── Piano's line ──
    pianoPaused: 'En pausa: {song}',
    pianoIdle: 'Toca con las notas que caen',

    // ── Guitar's line ──
    guitarSongs: plural({
      one: '{n} canción tuya',
      many: '{n} de canciones tuyas',
      other: '{n} canciones tuyas',
    }),
    guitarIdle: 'Afinador, acordes y canciones',

    // ── Account's line ──
    accountSignedIn: 'Sesión de {name}',

    // ── Leagues' line ──
    leaguesSignedOut: 'Inicia sesión para subir de peldaño',
    leaguesIdle: 'Un peldaño más cada semana',
    leaguesNoPoints: '{rung}, sin puntos esta semana',
    leaguesPlace: ordinal({ other: '{rung}, {n}.º de {size}' }),

    // ── Legend's line ──
    legendIdle: 'La melodía que canta todo el mundo',
    legendClosed: 'Legend está cerrada ahora mismo',
    legendBest: 'Cantada, mejor marca: {best}\u00a0%',

    // ── Settings' line ──
    settingsMicOff: 'El micrófono está desactivado',
    settingsIdle: 'Micrófono, almacenamiento, aspecto',
  } satisfies Translation<MoreMessages>,
  { sameAsEnglish: ['karaoke', 'piano', 'legend'] },
)
