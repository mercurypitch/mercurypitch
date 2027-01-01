// The store shots are taken in one language a run (shots/language.ts). Asking
// for one is asking for a picture of the store build in it, so only what that
// build offers can be had, and what it offers has to be ready to be taken.

import { describe, expect, it } from 'vitest'
import { SHOT_LANGUAGES, shotLanguage, SHOTS_LANGUAGE_ENV, } from '../shots/language'
// @ts-expect-error -- a plain .mjs module with no types, shared with the Vite
// config and with scripts/assert-bundle.mjs.
import { completeLocales } from '../store-contents.mjs'

describe('the language of a run of store shots', () => {
  it('is English on an English phone when nothing asks for another', () => {
    expect(shotLanguage('', ['en', 'es'])).toMatchObject({
      code: 'en',
      device: 'en-US',
    })
  })

  it('is the one asked for, on a phone set to it', () => {
    expect(shotLanguage('es', ['en', 'es'])).toMatchObject({
      code: 'es',
      device: 'es-ES',
    })
  })

  it('refuses a language the store build does not offer, and says where that is decided', () => {
    expect(() => shotLanguage('es', ['en'])).toThrow(
      `${SHOTS_LANGUAGE_ENV} is "es", and the store build offers en (LOCALES in apps/mercurypitch/store-contents.mjs).`,
    )
  })

  it('refuses a language nobody has written a row for', () => {
    expect(() => shotLanguage('pt', ['en', 'pt'])).toThrow(
      'SHOT_LANGUAGES in shots/language.ts has no row for it',
    )
  })

  it('can take every language the store build offers today', () => {
    for (const code of completeLocales() as string[]) {
      expect(shotLanguage(code).code).toBe(code)
    }
  })

  it('keeps out of a Spanish frame what an English one must not say, and an error in Spanish', () => {
    const refused = (text: string): boolean =>
      SHOT_LANGUAGES.es?.notInFrame.some((rule) => rule.test(text)) === true

    expect(refused('The song could not be loaded.')).toBe(true)
    expect(refused('No se ha podido cargar la canción.')).toBe(true)
    expect(refused('Estás sin conexión, pero puedes cantar.')).toBe(true)
    expect(refused('Elige una sala. Hazla sonar.')).toBe(false)
  })

  it('keeps the same out of a French frame, and an error in French', () => {
    const refused = (text: string): boolean =>
      SHOT_LANGUAGES.fr?.notInFrame.some((rule) => rule.test(text)) === true

    expect(refused('The song could not be loaded.')).toBe(true)
    expect(refused('La chanson n’a pas pu être chargée.')).toBe(true)
    expect(refused('Les pistes n’ont pas pu être chargées.')).toBe(true)
    expect(refused('Mercury Pitch ne répond pas pour le moment.')).toBe(true)
    expect(refused('Tu es hors ligne, mais tu peux chanter.')).toBe(true)
    expect(refused('Ta voix n’est envoyée à aucun serveur.')).toBe(true)
    // The offer's own promise, and what a singer reads on a good day.
    expect(refused('La chanson est là, même hors\u00a0ligne')).toBe(false)
    expect(
      refused('Ton oreille, dans un nombre qui ne sait pas te\u00a0flatter.'),
    ).toBe(false)
    expect(refused('Choisis ta salle. Fais-la vibrer.')).toBe(false)
  })

  it('keeps the same out of an Italian frame, and an error in Italian', () => {
    const refused = (text: string): boolean =>
      SHOT_LANGUAGES.it?.notInFrame.some((rule) => rule.test(text)) === true

    expect(refused('The song could not be loaded.')).toBe(true)
    expect(refused('Non è stato possibile caricare la canzone.')).toBe(true)
    expect(refused('Le note non si sono caricate.')).toBe(true)
    expect(refused('Mercury Pitch non risponde.')).toBe(true)
    expect(refused('Sei offline, ma puoi cantare.')).toBe(true)
    expect(refused('La voce non viene inviata a nessun server.')).toBe(true)
    // The offer's own promise, and what a singer reads on a good day.
    expect(refused('Le tue canzoni, anche offline')).toBe(false)
    expect(refused('Scegli una stanza. Fai un suono.')).toBe(false)
  })

  it('keeps the same out of a Croatian frame, and an error in Croatian', () => {
    const refused = (text: string): boolean =>
      SHOT_LANGUAGES.hr?.notInFrame.some((rule) => rule.test(text)) === true

    expect(refused('The song could not be loaded.')).toBe(true)
    expect(refused('Analiza ove pjesme nije uspjela.')).toBe(true)
    expect(refused('Popis pjesama se nije otvorio.')).toBe(true)
    expect(refused('Mercury Pitch ne odgovara.')).toBe(true)
    expect(refused('Nema interneta. Pjevati možeš i bez njega.')).toBe(true)
    expect(refused('Zvuk je prekinut')).toBe(true)
    expect(refused('Tvoj se glas ne šalje ni na jedan poslužitelj.')).toBe(true)
    // The offer's own promise, a drill's name, and a good day's words.
    expect(refused('Na tvojem uređaju, i bez interneta')).toBe(false)
    expect(refused('Nađi grešku')).toBe(false)
    expect(
      refused('Dio aplikacije: sviraju i kad je telefon bez interneta.'),
    ).toBe(false)
    expect(refused('Neprekinuta linija, bez pauze')).toBe(false)
    expect(refused('Odaberi sobu. Neka se čuje.')).toBe(false)
  })
})
