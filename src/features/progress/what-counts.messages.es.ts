// ============================================================
// What counts where, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A run is a `ronda`, and a leaderboard a `clasificación`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WhatCountsMessages } from './what-counts.messages'

export const MESSAGES = registerCatalog('i18n:what-counts.es', {
  title: 'Qué cuenta y dónde',
  lede: 'Todo lo que cantas y se puntúa es una ronda. Las hay de cuatro tipos, se cuentan juntas, y el color te dice cuál es cuál allí donde las veas.',

  ranked: 'Para la clasificación',
  notRanked: 'Fuera de la clasificación',

  // ── The four chapters ──
  compared: 'Por qué algunas rondas quedan fuera de la clasificación',
  comparedText:
    'Una clasificación solo significa algo cuando todo el mundo ha cantado lo mismo. La melodía de una práctica la eliges tú, y un ejercicio lo repites tantas veces como quieras, así que ninguno de los dos sirve para comparar a unas personas con otras. Se puntúan para ti, y cuentan igualmente para tu racha, tus insignias y tus totales.',
  counted: 'Dónde se cuentan tus rondas',
  countedText:
    'Con la sesión iniciada, tus rondas se cuentan en toda tu cuenta, en cada dispositivo en el que inicies sesión. Sin sesión, se cuentan en el dispositivo en el que las hiciste, y por cada dirección del sitio web, así que las rondas del sitio de desarrollo no se suman a las del principal. Al iniciar sesión, se juntan.',
  published: 'Publicar no añade una ronda',
  publishedText:
    'Los resultados de Comunidad son copias de rondas completadas, y las melodías son las que has compartido. Publicar o ver un resultado no añade una ronda al historial de práctica de nadie. Los resultados y las melodías publicados se cuentan aparte de tus totales de rondas.',
  trend: 'Cuando la tendencia de la puntuación sigue vacía',
  trendText:
    'La línea de tendencia se dibuja solo con las rondas que guardan el detalle del tono nota a nota, así que puede necesitar algunas rondas más que el recuento. El recuento nunca espera por eso: si la ronda se ha hecho, está en el número.',
} satisfies Translation<WhatCountsMessages>)
