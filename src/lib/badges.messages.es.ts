// ============================================================
// The badges: each one's name and its two lines, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// The names say what was done, never who did it, so nobody is given a gender.
// A line says it as done (`Reto básico completado`), and how to earn it is an
// order (`Completa cualquier reto básico`).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { BadgesMessages } from './badges.messages'

export const MESSAGES = registerCatalog('i18n:badges.es', {
  // ── The first challenge of a kind ──
  'First Victory': 'Primera victoria',
  'First Victory: line': 'Reto básico completado',
  'First Victory: how': 'Completa cualquier reto básico',
  // "Loud and clear", of a note that is high (`alto`).
  'High & Mighty': 'Alto y claro',
  'High & Mighty: line': 'Reto de notas agudas completado',
  'High & Mighty: how': 'Completa cualquier reto de notas agudas',
  // What comes from the heart comes from there, and so does a low note.
  'Bass Foundation': 'Desde lo más hondo',
  'Bass Foundation: line': 'Reto de notas graves completado',
  'Bass Foundation: how': 'Completa cualquier reto de notas graves',
  'Speed Demon': 'A toda velocidad',
  'Speed Demon: line': 'Reto de velocidad completado',
  'Speed Demon: how': 'Completa cualquier reto de velocidad',
  // Perfect pitch is `oído absoluto` only of an ear: a voice has `precisión`.
  'Perfect Start': 'Comienzo perfecto',
  'Perfect Start: line': 'Reto de precisión completado',
  'Perfect Start: how': 'Completa cualquier reto de precisión',
  'Scale Scholar': 'Escala a escala',
  'Scale Scholar: line': 'Reto de escalas completado',
  'Scale Scholar: how': 'Completa cualquier reto de escalas',
  'Interval Ace': 'As de intervalos',
  'Interval Ace: line': 'Reto de intervalos completado',
  'Interval Ace: how': 'Completa cualquier reto de intervalos',
  'Harmony Builder': 'Nota sobre nota',
  'Harmony Builder: line': 'Reto de armonía completado',
  'Harmony Builder: how': 'Completa cualquier reto de armonía',
  'Agile Voice': 'Voz ágil',
  'Agile Voice: line': 'Reto de agilidad completado',
  'Agile Voice: how': 'Completa cualquier reto de agilidad',
  'Full Spectrum': 'De punta a punta',
  'Full Spectrum: line': 'Reto de rango completado',
  'Full Spectrum: how': 'Completa cualquier reto de rango',
  'Dynamic Control': 'De menos a más',
  'Dynamic Control: line': 'Reto de dinámica completado',
  'Dynamic Control: how': 'Completa cualquier reto de dinámica',
  'Echo Artist': 'Artista del eco',
  'Echo Artist: line': 'Reto de llamada y respuesta completado',
  'Echo Artist: how': 'Completa cualquier reto de llamada y respuesta',

  // ── Challenges and streaks ──
  'First Steps': 'El primer paso',
  'First Steps: line': 'Primer reto completado',
  'First Steps: how': 'Completa 1 reto',
  'On Fire': 'En racha',
  'On Fire: line': 'Racha de 7 días de práctica',
  'On Fire: how': 'Mantén una racha de 7 días de práctica',
  'Streak Master': 'Racha imparable',
  'Streak Master: line': 'Racha de 14 días de práctica',
  'Streak Master: how': 'Llega a una racha de 14 días de práctica',
  // `Pleno`: every one of them, as in a draw.
  'All Star': 'Pleno de bronce',
  'All Star: line': 'Todas las insignias de bronce de práctica, conseguidas',
  'All Star: how': 'Consigue todas las insignias de bronce de práctica',

  // ── A place on a Legend's board ──
  // By their metals: a `segunda voz` is the harmony in a duet, not second place.
  'First Voice': 'Voz de oro',
  'First Voice: line': 'Primer puesto en la clasificación de Legend',
  'First Voice: how':
    'Queda en el primer puesto cuando se cierre la clasificación de Legend',
  'Second Voice': 'Voz de plata',
  'Second Voice: line': 'Segundo puesto en la clasificación de Legend',
  'Second Voice: how':
    'Queda en el segundo puesto cuando se cierre la clasificación de Legend',
  'Third Voice': 'Voz de bronce',
  'Third Voice: line': 'Tercer puesto en la clasificación de Legend',
  'Third Voice: how':
    'Queda en el tercer puesto cuando se cierre la clasificación de Legend',
} satisfies Translation<BadgesMessages>)
