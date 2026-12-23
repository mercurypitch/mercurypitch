// ============================================================
// The banned words: each language's list, and the Spanish glossary's own
// ============================================================

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { BANNED_WORDS, bannedWordsIn } from './banned-words'

/** The glossary's section 9, cut at the words it keeps out of the check. */
const SECTION = readFileSync(
  resolve(__dirname, '../../../docs/i18n/glossary-es.md'),
  'utf8',
)
  .split('\n## 9. Banned words and rejected alternatives\n')[1]
  .split('\nWords that are wrong in one sense')[0]

/** The first cell of each row of its two tables, less the headings. */
const CELLS = SECTION.split('\n')
  .filter((line) => line.startsWith('| `'))
  .map((line) => line.split(' | ')[0])

const quoted = (text: string): string[] =>
  [...text.matchAll(/`([^`]+)`/gu)].map((match) => match[1])

const ENTRIES = CELLS.flatMap((cell) => quoted(cell.replace(/\([^)]*\)/gu, '')))

/** The words a cell gives as examples of its entry, in brackets. */
const EXAMPLES = CELLS.filter((cell) => !cell.includes('(not')).flatMap(
  (cell) => [...cell.matchAll(/\(([^)]*)\)/gu)].flatMap(([, t]) => quoted(t)),
)

describe('the banned words', () => {
  it('catch each seed word of every language, its family by its stem', () => {
    const said = {
      es: 'Desbloquear el viaje con IA, inteligencia artificial',
      de: 'Freischalten, die Reise, KI, mit künstlicher Intelligenz',
      fr: 'Débloquez le parcours, IA, intelligence artificielle',
      it: 'Sbloccare il percorso, IA, intelligenza artificiale',
      hr: 'Otključati putovanje, UI, umjetne inteligencije',
    } as const

    expect({
      es: bannedWordsIn(said.es, 'es'),
      de: bannedWordsIn(said.de, 'de'),
      fr: bannedWordsIn(said.fr, 'fr'),
      it: bannedWordsIn(said.it, 'it'),
      hr: bannedWordsIn(said.hr, 'hr'),
    }).toEqual({
      es: ['Desbloquear', 'viaje', 'IA', 'inteligencia artificial'],
      de: ['Freischalten', 'Reise', 'KI', 'künstlicher Intelligenz'],
      fr: ['Débloquez', 'parcours', 'IA', 'intelligence artificielle'],
      it: ['Sbloccare', 'percorso', 'IA', 'intelligenza artificiale'],
      hr: ['Otključati', 'putovanje', 'UI', 'umjetne inteligencije'],
    })
  })

  it('let a word through that only holds one inside it', () => {
    expect([
      bannedWordsIn('Vía libre para la sala', 'es'),
      bannedWordsIn('Die Kirche und das Kino', 'de'),
      bannedWordsIn('Ui, kako lijepo', 'hr'),
      bannedWordsIn('Toca el micrófono', 'es'),
    ]).toEqual([[], [], [], []])
  })
})

describe("the Spanish banned words, held to the glossary's section 9", () => {
  it('are its entries, no more and no fewer', () => {
    const list = BANNED_WORDS.es.map((each) =>
      typeof each === 'string' ? each : each.entry,
    )

    expect(ENTRIES.length).toBeGreaterThan(100)
    expect([...list].sort()).toEqual([...ENTRIES].sort())
  })

  it('catch every word the glossary gives as an example of one', () => {
    expect(EXAMPLES).toContain('tranquilamente')
    expect(
      EXAMPLES.filter((word) => bannedWordsIn(word, 'es').length === 0),
    ).toEqual([])
  })

  it('let the workbench through, and not a bank', () => {
    expect([
      bannedWordsIn('El banco de trabajo te propone tres pruebas', 'es'),
      bannedWordsIn('Ve al banco, y luego: el banco', 'es'),
    ]).toEqual([[], ['el banco']])
  })

  it('let a singer be unblocked where singers are, and nowhere else', () => {
    expect([
      bannedWordsIn('Desbloquear', 'es', 'i18n:blocked-list.es'),
      bannedWordsIn('Desbloquear', 'es', 'i18n:singer-sheet.es'),
      bannedWordsIn('Desbloquear', 'es', 'i18n:shell.es'),
    ]).toEqual([[], [], ['Desbloquear']])
  })

  it("let a guitar's tuning be named in its tuner, and nowhere else", () => {
    expect([
      bannedWordsIn('Afinación', 'es', 'i18n:guitar-tools.es'),
      bannedWordsIn('Afinación', 'es', 'i18n:guitar-modes.es'),
      bannedWordsIn('Afinación', 'es', 'i18n:home-note.es'),
    ]).toEqual([[], ['Afinación'], ['Afinación']])
  })

  it('ban a recording for a take, and let a real one through', () => {
    expect([
      bannedWordsIn('Guarda la grabación', 'es', 'i18n:sing-take.es'),
      bannedWordsIn('La grabación de Merc', 'es', 'i18n:about.es'),
      bannedWordsIn('La grabación de Merc', 'es'),
    ]).toEqual([['grabación'], [], []])
  })

  it('read a no-break space inside a phrase as a space', () => {
    expect(bannedWordsIn('Una segunda\u00a0voz', 'es')).toEqual(['segunda voz'])
  })
})
