// ============================================================
// The pushed screens' titles, in Spanish (es-ES)
// ============================================================
//
// The names, and the widths they were measured in, are the glossary's
// (docs/i18n/glossary-es.md, section 3).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ScreenTitlesMessages } from './screen-titles.messages'

export const MESSAGES = registerCatalog(
  'i18n:screen-titles.es',
  {
    // ── Settings and the screens under it ──
    settings: 'Ajustes',
    account: 'Cuenta',
    'account-name': 'Nombre',
    devices: 'Dispositivos',
    'blocked-singers': 'Cantantes bloqueados',
    'delete-account': 'Eliminar cuenta',
    microphone: 'Micrófono',
    'room-noise': 'Ruido ambiente',
    storage: 'Almacenamiento',
    'this-phone': select({
      phone: 'Este teléfono',
      iPad: 'Este iPad',
      tablet: 'Esta tableta',
    }),
    appearance: 'Aspecto',
    about: 'Acerca de',
    licenses: 'Licencias y créditos',
    karaoke: 'Karaoke',
    'karaoke-studio': 'Estudio de Karaoke',

    // ── Merc's nine exercises ──
    'long-note': 'Nota larga',
    echo: 'Eco',
    'lip-roll': 'Trino labial',
    'ng-slides': 'Sirenas ng',
    'warm-up': 'Calentamiento',
    'home-note': 'Nota casa',
    'first-note': 'Primera nota',
    leap: 'Salto',
    harmony: 'Armonía',

    // ── The More sheet's screens ──
    leagues: 'Ligas',
    legend: 'Legend',
    community: 'Comunidad',
    'community-result': 'Resultado compartido',
    'voice-constellation': 'Constelación de voces',
  } satisfies Translation<ScreenTitlesMessages>,
  { sameAsEnglish: ['karaoke', 'legend'] },
)
