// ============================================================
// The legends' epithets, held to their English
// ============================================================
//
// The line under a famous singer's name on a reveal, on a share card and in
// Voice constellation, the one a singer without a line of their own gets,
// and what a screen reader says of the portrait. Written before the words
// moved into messages, and left as it was by the move.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it } from 'vitest'
import { legendArt, LegendCaricature, LEGENDS } from './LegendCaricature'

afterEach(cleanup)

const EPITHETS = {
  'Elvis Presley': 'The King of Rock and Roll',
  'Frank Sinatra': 'Ol’ Blue Eyes',
  'Freddie Mercury': 'Champion of the mic stand',
  'Johnny Cash': 'The Man in Black',
  'Barry White': 'The Walrus of Love',
  'Amy Winehouse': 'The beehive & the blues',
  Cher: 'The Goddess of Pop',
  Adele: 'Voice like rolling thunder',
  'Whitney Houston': 'The Voice',
  'Bruce Dickinson': 'The air-raid siren',
  'Kurt Cobain': 'The voice of a generation',
  'David Bowie': 'The Starman',
  'Mariah Carey': 'Queen of the whistle note',
  'Celine Dion': 'My heart will go on',
  'Michael Jackson': 'The King of Pop',
  Prince: 'His Purple Majesty',
  'Luciano Pavarotti': 'The tenor of tenors',
  'Aretha Franklin': 'The Queen of Soul',
  'Louis Armstrong': 'Satchmo',
  'Nina Simone': 'The High Priestess of Soul',
  'Ariana Grande': 'The ponytail and the whistle register',
  'Édith Piaf': 'The Little Sparrow',
  'Umm Kulthum': 'The Star of the East',
  'Nusrat Fateh Ali Khan': 'The King of Qawwali',
  'Miriam Makeba': 'Mama Africa',
  'Billie Holiday': 'Lady Day',
  'Paul Robeson': 'The voice that carried freedom',
  'Dolly Parton': 'The Queen of Country',
  'PJ Harvey': 'The shape-shifting rock voice',
  'Patti Smith': 'The Punk Poet Laureate',
  'Lady Gaga': 'The shape-shifting pop voice',
}

describe("a legend's epithet, word for word", () => {
  it('is each of the thirty-one, under the name it belongs to', () => {
    expect(
      Object.fromEntries(
        Object.entries(LEGENDS).map(([name, art]) => [name, art.epithet]),
      ),
    ).toEqual(EPITHETS)
    expect(legendArt('Freddie Mercury').epithet).toBe(
      'Champion of the mic stand',
    )
  })

  it('is the same line for every singer without one', () => {
    expect(legendArt('Grace Hopper').epithet).toBe(
      'A voice you share the sky with',
    )
  })
})

describe("a portrait's name to a screen reader", () => {
  it('says whose portrait it is, drawn or not', () => {
    render(() => <LegendCaricature legend="Freddie Mercury" />)
    expect(
      screen.getByRole('img', {
        name: 'Constellation portrait of Freddie Mercury',
      }),
    ).toBeInTheDocument()
    render(() => <LegendCaricature legend="Grace Hopper" />)
    expect(
      screen.getByRole('img', {
        name: 'Constellation portrait of Grace Hopper',
      }),
    ).toBeInTheDocument()
  })
})
