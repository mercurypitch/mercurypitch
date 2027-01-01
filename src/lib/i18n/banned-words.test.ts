// ============================================================
// The banned words: each language's list, and what its glossary says of it
// ============================================================

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { BANNED_WORDS, bannedWordsIn } from './banned-words'

/** The languages with a glossary, so with a list held to one. */
const GLOSSARIES = ['es', 'de', 'fr', 'it', 'hr'] as const

const quoted = (text: string): string[] =>
  [...text.matchAll(/`([^`]+)`/gu)].map((match) => match[1])

/**
 * What the two tables of a glossary's section 9 ban, and the words they give
 * as examples of an entry, in brackets. The section is cut at the words it
 * keeps out of the check.
 */
function bannedInGlossary(language: (typeof GLOSSARIES)[number]): {
  readonly entries: string[]
  readonly examples: string[]
} {
  const section = readFileSync(
    resolve(__dirname, `../../../docs/i18n/glossary-${language}.md`),
    'utf8',
  )
    .split('\n## 9. Banned words and rejected alternatives\n')[1]
    .split('\nWords that are wrong in one sense')[0]
  /** The first cell of each row, less the headings. */
  const cells = section
    .split('\n')
    .filter((line) => line.startsWith('| `'))
    .map((line) => line.split(' | ')[0])
  return {
    entries: cells.flatMap((cell) => quoted(cell.replace(/\([^)]*\)/gu, ''))),
    examples: cells
      .filter((cell) => !cell.includes('(not'))
      .flatMap((cell) =>
        [...cell.matchAll(/\(([^)]*)\)/gu)].flatMap(([, words]) =>
          quoted(words),
        ),
      ),
  }
}

describe('the banned words', () => {
  it('catch each seed word of every language, its family by its stem', () => {
    const said = {
      es: 'Desbloquear el viaje con IA, inteligencia artificial',
      de: 'Freischalten, die Reise, KI, mit künstlicher Intelligenz',
      fr: 'Débloquer le parcours, IA, intelligence artificielle',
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
      fr: ['Débloquer', 'parcours', 'IA', 'intelligence artificielle'],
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

  it("read a placeholder's name as code, and the words around it", () => {
    expect([
      bannedWordsIn('{score} Punkte, {cents} Cent daneben', 'de'),
      bannedWordsIn('{n} Cents daneben', 'de'),
      bannedWordsIn('Una segunda {n} voz', 'es'),
    ]).toEqual([[], ['Cents'], []])
  })
})

describe.each(GLOSSARIES)(
  'the banned words of %s, held to section 9 of its glossary',
  (language) => {
    const { entries, examples } = bannedInGlossary(language)

    it('are its entries, no more and no fewer', () => {
      const list = BANNED_WORDS[language].map((each) =>
        typeof each === 'string' ? each : each.entry,
      )

      expect(entries.length).toBeGreaterThan(100)
      expect([...list].sort()).toEqual([...entries].sort())
    })

    it('catch every word it gives as an example of one', () => {
      const known = {
        es: 'tranquilamente',
        de: 'künstlicher Intelligenz',
        fr: 'tranquillement',
        it: 'tranquillamente',
        hr: 'spokojno',
      }
      expect(examples).toContain(known[language])
      expect(
        examples.filter((word) => bannedWordsIn(word, language).length === 0),
      ).toEqual([])
    })
  },
)

describe('the Spanish banned words', () => {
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

describe('the German banned words', () => {
  it('tell the polite "you" from "she" and "they" by its capital', () => {
    expect([
      bannedWordsIn('Tippen Sie hier, Ihre Stimme zählt', 'de'),
      bannedWordsIn('Halte sie, bis sie ins Licht kommt', 'de'),
      bannedWordsIn('Merc singt mit ihr und ihren Tönen', 'de'),
    ]).toEqual([['Sie', 'Ihre'], [], []])
  })

  it("let a TV's setting be called by its name, and nothing else", () => {
    expect([
      bannedWordsIn('Schalte AI Sound am Fernseher aus', 'de'),
      bannedWordsIn('AI hört dir zu', 'de'),
    ]).toEqual([[], ['AI']])
  })

  it('ban a recording for a take, and let a real one through', () => {
    expect([
      bannedWordsIn('Die Aufnahme behalten', 'de', 'i18n:sing-take.de'),
      bannedWordsIn('Aufnahmen von Merc', 'de', 'i18n:shell.de'),
      bannedWordsIn('Die Aufnahme von Merc', 'de', 'i18n:about.de'),
    ]).toEqual([['Aufnahme'], ['Aufnahmen'], []])
  })

  it('let a word through that a banned one only begins', () => {
    expect([
      bannedWordsIn('Dein Benutzername', 'de'),
      bannedWordsIn('Die Stimme und die Töne', 'de'),
      bannedWordsIn('Sechs Schläge im Takt', 'de'),
    ]).toEqual([[], [], []])
  })
})

describe('the French banned words', () => {
  it('let a singer be unblocked where singers are, and nowhere else', () => {
    expect([
      bannedWordsIn('Débloquer', 'fr', 'i18n:blocked-list.fr'),
      bannedWordsIn('Déblocage…', 'fr', 'i18n:singer-sheet.fr'),
      bannedWordsIn('Débloquer', 'fr', 'i18n:shell.fr'),
    ]).toEqual([[], [], ['Débloquer']])
  })

  it('ban a recording for a take, and let a real one through', () => {
    expect([
      bannedWordsIn('Garde l’enregistrement', 'fr', 'i18n:sing-take.fr'),
      bannedWordsIn('L’enregistrement de Merc', 'fr', 'i18n:about.fr'),
      bannedWordsIn('L’enregistrement de Merc', 'fr'),
    ]).toEqual([['enregistrement'], [], []])
  })

  it('know the polite "you" by its words and by the end of its verbs', () => {
    expect([
      bannedWordsIn('Chantez, vous avez votre micro', 'fr'),
      bannedWordsIn('Faites vibrer tes lèvres', 'fr'),
      bannedWordsIn('Trois séances faites', 'fr'),
    ]).toEqual([['vous', 'votre', 'Chantez'], ['Faites vibrer'], []])
  })

  it('let the four other words that end so through, as often as they come', () => {
    expect([
      bannedWordsIn(
        'Chez toi, le nez en l’air, assez fort. Allez\u00a0!',
        'fr',
      ),
      bannedWordsIn('Chez toi ou chez Merc', 'fr'),
      bannedWordsIn('Chez toi ou chez Merc, parlez assez fort', 'fr'),
    ]).toEqual([[], [], ['parlez']])
  })

  it('let a song be called by its title', () => {
    expect([
      bannedWordsIn('« Ah\u00a0! vous dirai-je, maman »', 'fr'),
      bannedWordsIn('« Ah\u00a0! vous dirai-\u2060je, maman »', 'fr'),
      bannedWordsIn('Vous dirai-je, ou vous', 'fr'),
    ]).toEqual([[], [], ['vous']])
  })

  it('read a word through the marks that say where a line may break', () => {
    expect([
      bannedWordsIn('Salle déver\u00adrouillée', 'fr'),
      bannedWordsIn('Desblo\u200bqueado', 'es'),
      bannedWordsIn('Frei\u2060schalten', 'de'),
    ]).toEqual([['déverrouillée'], ['Desbloqueado'], ['Freischalten']])
  })

  it('catch a gender, and one made up to hide it', () => {
    expect([
      bannedWordsIn('Es-tu prêt\u00a0?', 'fr'),
      bannedWordsIn('Merc t’a dépassée', 'fr'),
      bannedWordsIn('Prêt·e pour ta séance', 'fr'),
      bannedWordsIn('Chanson prête · Retro Analog Studio', 'fr'),
      bannedWordsIn('Tu es seule sur la scène', 'fr'),
      bannedWordsIn('Tu es seulement à 3 cents', 'fr'),
    ]).toEqual([
      ['Es-tu prêt'],
      ['t’a dépassée'],
      ['Prêt·e'],
      [],
      ['Tu es seule'],
      [],
    ])
  })

  it('let the page of the seven weeks have its name, and nothing else', () => {
    expect([
      bannedWordsIn('Parcours', 'fr', 'i18n:tab-names.fr'),
      bannedWordsIn('Ouvrir Parcours', 'fr'),
      bannedWordsIn('Retrouve-le sur la page Parcours.', 'fr'),
      bannedWordsIn('Commence ton parcours guidé', 'fr'),
      bannedWordsIn('Commence ton parcours vocal', 'fr'),
    ]).toEqual([[], [], [], [], ['parcours']])
  })

  it('let the phone have its audio session', () => {
    expect([
      bannedWordsIn('Session audio', 'fr', 'i18n:this-phone.fr'),
      bannedWordsIn('Double session', 'fr', 'i18n:achievements.fr'),
    ]).toEqual([[], ['session']])
  })
})

describe('the Italian banned words', () => {
  it('let a singer be unblocked where singers are, and nowhere else', () => {
    expect([
      bannedWordsIn('Sblocca', 'it', 'i18n:blocked-list.it'),
      bannedWordsIn('Sblocco…', 'it', 'i18n:singer-sheet.it'),
      bannedWordsIn('Sblocca', 'it', 'i18n:shell.it'),
    ]).toEqual([[], [], ['Sblocca']])
  })

  it('ban a recording for a take, and let a real one through', () => {
    expect([
      bannedWordsIn('Conserva la registrazione', 'it', 'i18n:sing-take.it'),
      bannedWordsIn('La registrazione di Merc', 'it', 'i18n:about.it'),
      bannedWordsIn('La registrazione di Merc', 'it'),
    ]).toEqual([['registrazione'], [], []])
  })

  it('tell the polite "you" from "she" by its capital', () => {
    expect([
      bannedWordsIn('Lei canta, Merc ascolta', 'it'),
      bannedWordsIn('Merc canta con lei', 'it'),
      bannedWordsIn('Toccate qui, la vostra voce conta', 'it'),
    ]).toEqual([['Lei'], [], ['vostra']])
  })

  it('know the plural "you" by the end of its verbs, and let four words through', () => {
    expect([
      bannedWordsIn('Prendete fiato', 'it'),
      bannedWordsIn('Merc ripete la frase: tre settimane complete', 'it'),
      bannedWordsIn('La rete manca, scegliete un’altra canzone', 'it'),
    ]).toEqual([['Prendete'], [], ['scegliete']])
  })

  it('catch a gender, and one made up to hide it', () => {
    expect([
      bannedWordsIn('Sei pronta?', 'it'),
      bannedWordsIn('Sei entrato in Skyvox', 'it'),
      bannedWordsIn('Pronto/a per la tua sessione', 'it'),
      bannedWordsIn('Prontə per la tua sessione', 'it'),
      bannedWordsIn('Canzone pronta · Retro Analog Studio', 'it'),
      bannedWordsIn('{name} ti ha superato', 'it'),
    ]).toEqual([
      ['Sei pronta'],
      ['Sei entrato'],
      ['Pronto/a'],
      ['Prontə'],
      [],
      [],
    ])
  })

  it('tell six of a thing from "you are"', () => {
    expect([
      bannedWordsIn('Sei note accese', 'it'),
      bannedWordsIn('Sei battute, poi una pausa', 'it'),
      bannedWordsIn('Sei salita', 'it'),
    ]).toEqual([[], [], ['Sei salita']])
  })

  it('let the names that hold a banned word through', () => {
    expect([
      bannedWordsIn('Termini di utilizzo (in inglese)', 'it'),
      bannedWordsIn('Mercury\u00a0Pitch non risponde', 'it'),
      bannedWordsIn('Il tuo nome utente', 'it'),
      bannedWordsIn('Utilizza il pitch di un altro utente', 'it'),
    ]).toEqual([[], [], [], ['utente', 'Utilizza', 'pitch']])
  })

  it('let the page of the seven weeks have its name, and nothing else', () => {
    expect([
      bannedWordsIn('Percorso', 'it', 'i18n:tab-names.it'),
      bannedWordsIn('Apri Percorso', 'it'),
      bannedWordsIn('Lo ritrovi nella pagina Percorso.', 'it'),
      bannedWordsIn('Inizia il tuo percorso guidato', 'it'),
      bannedWordsIn('Inizia il tuo percorso vocale', 'it'),
    ]).toEqual([[], [], [], [], ['percorso']])
  })

  it('read a wrong accent, and an apostrophe in the place of one', () => {
    expect([
      bannedWordsIn('E’ calante, perchè scende un pò', 'it'),
      bannedWordsIn('È calante, perché scende un po’', 'it'),
    ]).toEqual([['E’', 'perchè', 'pò'], []])
  })
})

describe('the Croatian banned words', () => {
  it('ban what unlocks everywhere, and let a singer be unblocked', () => {
    expect([
      bannedWordsIn('Otključano', 'hr', 'i18n:shell.hr'),
      bannedWordsIn('Otključaj', 'hr', 'i18n:blocked-list.hr'),
      bannedWordsIn('Deblokiraj', 'hr', 'i18n:blocked-list.hr'),
    ]).toEqual([['Otključano'], ['Otključaj'], []])
  })

  it('ban a recording for a take, and let a real one through', () => {
    expect([
      bannedWordsIn('Sačuvaj snimku', 'hr', 'i18n:sing-take.hr'),
      bannedWordsIn('Snimke iz sobe Karaoke', 'hr', 'i18n:storage.hr'),
      bannedWordsIn('Snimke iz sobe Karaoke', 'hr'),
    ]).toEqual([['snimku'], [], []])
  })

  it('tell the polite "you" from a chord, and know its verbs by their end', () => {
    expect([
      bannedWordsIn('Pjevajte, Vi ste na redu', 'hr'),
      bannedWordsIn('Dodirnite mikrofon', 'hr'),
      bannedWordsIn('Progresija I-V-vi-IV', 'hr'),
      bannedWordsIn('Tvoje vlastite ljestvice i različite boje', 'hr'),
    ]).toEqual([['Vi', 'ste', 'Pjevajte'], ['Dodirnite'], [], []])
  })

  it('catch a gender in the past, on either side of its short word', () => {
    expect([
      bannedWordsIn('Otpjevao si frazu', 'hr'),
      bannedWordsIn('Pogodio si ton', 'hr'),
      bannedWordsIn('Kad si otpjevala frazu', 'hr'),
      bannedWordsIn('Ako si ga promašio, ponovi', 'hr'),
      bannedWordsIn('Nisi pogodila ton', 'hr'),
      bannedWordsIn('{name} te prestigao', 'hr'),
    ]).toEqual([
      ['Otpjevao si'],
      ['Pogodio si'],
      ['si otpjevala'],
      ['si ga promašio'],
      ['Nisi pogodila'],
      ['prestigao'],
    ])
  })

  it('let the past of a thing through, and that of Merc', () => {
    expect([
      bannedWordsIn('Pjesma je sačuvana, a krug je stao', 'hr'),
      bannedWordsIn('Nisam te čuo. Pokušaj ponovo.', 'hr'),
      bannedWordsIn('Promakao ti je jedan ton', 'hr'),
      bannedWordsIn('{name} te prestiže', 'hr'),
      bannedWordsIn('Na pola si puta, i ti si dio benda', 'hr'),
    ]).toEqual([[], [], [], [], []])
  })

  it('catch a gender in a state, and let a place through', () => {
    expect([
      bannedWordsIn('Jesi li spremna?', 'hr'),
      bannedWordsIn('Prijavljen si', 'hr'),
      bannedWordsIn('Spreman si', 'hr'),
      bannedWordsIn('Spreman/na za pjevanje', 'hr'),
      bannedWordsIn('Pjesma je spremna, i ti si na redu', 'hr'),
      bannedWordsIn('Ako si na pola pjesme, stani', 'hr'),
      bannedWordsIn('Svaki dan si bliže, još si jedan ton iza', 'hr'),
      bannedWordsIn('Mikrofon je spreman', 'hr'),
    ]).toEqual([
      ['Jesi li spremna'],
      ['Prijavljen si'],
      ['Spreman si'],
      ['Spreman/na'],
      [],
      [],
      [],
      [],
    ])
  })

  it('know a future written in one word, or with a letter too many', () => {
    expect([
      bannedWordsIn('Čućeš ga opet', 'hr'),
      bannedWordsIn('Čuti ćeš ga opet', 'hr'),
      bannedWordsIn('Izbrisati će se samo playlista', 'hr'),
      bannedWordsIn('Čut ćeš ga opet, a ti ćeš pjevati', 'hr'),
      bannedWordsIn('Rezultati će se izbrisati', 'hr'),
    ]).toEqual([['Čućeš'], ['Čuti ćeš'], ['Izbrisati će'], [], []])
  })

  it('let no name take an ending', () => {
    expect([
      bannedWordsIn('Pjevaj s Mercom u Cloudu', 'hr'),
      bannedWordsIn('Mercova soba na Karaokeu', 'hr'),
      bannedWordsIn('Sobe koje vodi Merc i soba Karaoke', 'hr'),
      bannedWordsIn('Pokušaj za tablicu Legend', 'hr'),
    ]).toEqual([['Mercom', 'Cloudu'], ['Mercova', 'Karaokeu'], [], []])
  })

  it('let the names that hold a banned word through', () => {
    expect([
      bannedWordsIn('Isključi AI Sound na televizoru', 'hr'),
      bannedWordsIn('Audio sesija', 'hr', 'i18n:this-phone.hr'),
      bannedWordsIn('Korisničko ime u aplikaciji Mercury\u00a0Pitch', 'hr'),
      bannedWordsIn('Nije loše!', 'hr'),
      bannedWordsIn('Loše otpjevano', 'hr'),
    ]).toEqual([[], [], [], [], ['Loše']])
  })
})
