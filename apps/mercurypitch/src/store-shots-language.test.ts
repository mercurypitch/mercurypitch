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
    expect(() => shotLanguage('hr', ['en', 'hr'])).toThrow(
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

  it('keeps the same out of a German frame, and an error in German', () => {
    const refused = (text: string): boolean =>
      SHOT_LANGUAGES.de?.notInFrame.some((rule) => rule.test(text)) === true

    expect(refused('The song could not be loaded.')).toBe(true)
    expect(refused('Der Song konnte nicht geladen werden.')).toBe(true)
    expect(refused('Der Raum konnte ihn gerade nicht öffnen.')).toBe(true)
    expect(refused('Du bist offline. Singen kannst du trotzdem.')).toBe(true)
    expect(refused('Deine Stimme wird nicht hochgeladen.')).toBe(true)
    // What a singer reads on a good day has "nicht" and "können" in it too.
    expect(
      refused('Dein Gehör, in Einheiten, die dir nicht schmeicheln können.'),
    ).toBe(false)
    expect(refused('Wähl einen Raum. Lass ihn klingen.')).toBe(false)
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
})
