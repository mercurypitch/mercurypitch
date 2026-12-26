// ============================================================
// Banned words: how a list writes an entry
// ============================================================
//
// The lists are the glossaries' own (banned-words.es.ts and its sisters), and
// banned-words.ts reads them.

import type { CatalogId } from './copy'

/**
 * An entry is written as the glossary writes it: `clave` is that whole word
 * or phrase in any case, `desbloque*` any ending of it, `*ez` any word that
 * ends so, and an acronym (`IA`) is matched in its capitals alone.
 */
export interface BannedWord {
  readonly entry: string
  /** Matched with its capitals as they stand: `Sie` is not `sie`. */
  readonly asWritten?: true
  /** The words it may be, or the phrases it may be a part of. */
  readonly unless?: readonly string[]
  /** The catalogs where it is the right word. */
  readonly except?: readonly CatalogId[]
  /** The only catalogs it is banned in. */
  readonly only?: readonly CatalogId[]
}

/** One language's list. An entry with nothing more to say is its text. */
export type BannedList = readonly (string | BannedWord)[]
