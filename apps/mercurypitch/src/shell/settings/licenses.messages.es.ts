// ============================================================
// Licenses and credits, in Spanish (es-ES): the words around the licenses
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md). The
// licenses' names and texts stay in English.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LicensesMessages } from './licenses.messages'

export const MESSAGES = registerCatalog('i18n:licenses.es', {
  // ── The groups' titles ──
  libraries: 'Bibliotecas',
  phoneFrameworks: 'Componentes del sistema',
  fonts: 'Tipografías',
  models: 'Modelos',
  songs: 'Canciones',
  otherSoftware: 'Otro software',
  failed:
    'No se ha podido cargar la lista. Cierra esta pantalla y vuelve a abrirla.',
  sourceWithCommit: 'Código fuente: {address}, commit {commit}',
  source: 'Código fuente: {address}',

  // ── An entry, opened ──
  creditBy: '{name}, de {by}, {license}.',
  credit: '{name}, {license}.',
  songPage: 'Página de la canción',
  licensePage: 'Página de la licencia',
  sourceCode: 'Código fuente',
} satisfies Translation<LicensesMessages>)
