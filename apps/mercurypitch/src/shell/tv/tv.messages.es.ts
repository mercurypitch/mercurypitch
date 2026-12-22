// ============================================================
// The TV chooser and its Settings group, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The suggested choice is `Sugerencia`, a noun: `Recomendado` would have to
// agree with `Letra`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { TvMessages } from './tv.messages'

export const MESSAGES = registerCatalog('i18n:tv.es', {
  // ── The sheet ──
  title: 'Mostrar en el televisor',
  notNow: 'Ahora no',
  recommended: 'Sugerencia',
  connected: select({
    phone:
      '{tv} está conectado. Tu teléfono sigue siendo la sala y el micrófono.',
    iPad: '{tv} está conectado. Tu iPad sigue siendo la sala y el micrófono.',
    tablet:
      '{tv} está conectado. Tu tableta sigue siendo la sala y el micrófono.',
  }),
  connectedUnnamed: select({
    phone:
      'Hay un televisor conectado. Tu teléfono sigue siendo la sala y el micrófono.',
    iPad: 'Hay un televisor conectado. Tu iPad sigue siendo la sala y el micrófono.',
    tablet:
      'Hay un televisor conectado. Tu tableta sigue siendo la sala y el micrófono.',
  }),
  choices: 'Lo que muestra el televisor',
  remember: 'Recordar para {tv}',
  thisTv: 'este televisor',
  keepMirroring: select({
    phone: 'Seguir duplicando mi teléfono',
    iPad: 'Seguir duplicando mi iPad',
    tablet: 'Seguir duplicando mi tableta',
  }),

  // ── The choices, in the sheet and in Settings ──
  stage: 'Escenario',
  stageLine: 'Tu tono y la letra',
  lyrics: 'Letra',
  lyricsLine: 'La letra, a pantalla completa',
  mirror: 'Duplicado',
  mirrorLine: select({
    phone: 'El televisor muestra el teléfono',
    iPad: 'El televisor muestra el iPad',
    tablet: 'El televisor muestra la tableta',
  }),

  // ── Settings, Karaoke ──
  group: 'Televisor',
  noneYet: select({
    phone:
      'Cuando un televisor duplica este teléfono, eliges lo que muestra: el escenario, la letra o el teléfono.',
    iPad: 'Cuando un televisor duplica este iPad, eliges lo que muestra: el escenario, la letra o el iPad.',
    tablet:
      'Cuando un televisor duplica esta tableta, eliges lo que muestra: el escenario, la letra o la tableta.',
  }),
  unnamed: 'Un televisor sin nombre',
  forget: 'Olvidar',
  forgetTv: 'Olvidar {tv}',
  showsTv: 'Lo que muestra {tv}',
} satisfies Translation<TvMessages>)
