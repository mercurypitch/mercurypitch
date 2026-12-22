// ============================================================
// First Light's landing rule, by document
// ============================================================

import { describe, expect, it } from 'vitest'
import { DRILL_ADDRESS } from '@/features/ear-quiz/lab-door'
import { ENTRY_PAGES } from '@/seo/entry-pages'
import { EAR_QUIZ_DOOR_PATHS, firstLightOpensOn, isEarQuizDoor, ROOM_ENTRY_PATHS, } from './first-light-landing'

describe('the documents First Light may open on by itself', () => {
  // The home document, in every spelling it is served at, and the other
  // addresses that serve it: a drill's marketing link and the admin entries.
  it.each(['/', '/index.html', '/exercises/speed-scales', '/admin'])(
    'opens on %s',
    (pathname) => {
      expect(firstLightOpensOn(pathname)).toBe(true)
    },
  )

  // A search or a link that named one room gets that room.
  it.each([
    '/ear-lab',
    '/ear-lab/',
    '/ear-lab//',
    '/ear-lab.html',
    '/jam',
    '/jam-rooms',
    '/pitch-training',
    '/pitch-training.html',
    '/studio-night',
  ])('stays shut on the room entry %s', (pathname) => {
    expect(firstLightOpensOn(pathname)).toBe(false)
  })

  // Read off the model, so an entry that gains a bootHash is held here the
  // day it does: it would otherwise open on the welcome, not its room.
  it('names every entry document that boots the studio into a room', () => {
    const booted = ENTRY_PAGES.filter(
      (page) => page.bootHash !== undefined && page.bootHash !== '',
    ).flatMap((page) => [...page.paths])

    expect([...ROOM_ENTRY_PATHS].sort()).toEqual([...booted].sort())
  })

  it("stays shut on the drills the Ear Quiz's result opens", () => {
    const doors = Object.values(DRILL_ADDRESS)
    expect([...EAR_QUIZ_DOOR_PATHS].sort()).toEqual([...doors].sort())
    for (const door of doors) expect(firstLightOpensOn(door), door).toBe(false)
  })

  it("tells the quiz's drills from every other address", () => {
    expect(isEarQuizDoor('/exercises/which-tone-is-higher')).toBe(true)
    expect(isEarQuizDoor('/exercises/which-tone-is-higher/')).toBe(true)
    for (const other of ['/', '/ear-lab', '/exercises/speed-scales']) {
      expect(isEarQuizDoor(other), other).toBe(false)
    }
  })
})
