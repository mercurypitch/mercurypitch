// The rooms' screens as the language changes under them: every word they show
// comes through the language layer but the names of songs, parts and rooms.
import { cleanup, render } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterEach, describe, expect, it } from 'vitest'
import { buildBars } from '@/lib/midi-bars'
import { isPitchedMidiSongTrack } from '@/lib/midi-song'
import type { RoomSong } from '@/lib/room-songs/room-song'
import { tallyBars, tallyRun } from '@/lib/room-songs/run-tally'
import { turned } from '@/tests/helpers/language-turned'
import { guitarPieces } from './guitar/guitar-pieces'
import type { Reading, RoomResult } from './instrument-room'
import { ROOMS } from './instrument-rooms.messages'
import { pianoPieces } from './piano/piano-pieces'
import { ChooseSheet } from './ui/ChooseSheet'
import { PausePlate } from './ui/PausePlate'
import { ReadingCard } from './ui/ReadingCard'
import { RoomDoor } from './ui/RoomDoor'
import { RunResult } from './ui/RunResult'
import { SongSheet } from './ui/SongSheet'

const [PIANO] = pianoPieces() as [RoomSong]
const [GUITAR] = guitarPieces() as [RoomSong]
// A date is the device's own words, which the pseudo-language leaves alone.
const DAYS = ['25 December 2026', '22 December']
const NAMES = [PIANO.name, GUITAR.name, 'Velvet Rehearsal', 'song.mid', ...DAYS]
const none = (): void => undefined

/** What is left in plain English on `draw`'s screen, sheets included. */
function plainOn(draw: () => JSX.Element, names: string[] = []): string[] {
  render(draw)
  const [before, after, plain] = turned(document.body, [...NAMES, ...names])
  expect(before).toBeGreaterThan(1)
  expect(after).toBe(before)
  return plain
}

function resultOf(landedTo: number, over: Partial<RoomResult>): RoomResult {
  const bars = buildBars(64, PIANO.song.timeSignatures)
  const notes = Array.from({ length: 32 }, (_, beat) => ({
    beat,
    landed: beat < landedTo,
  }))
  return {
    tally: tallyRun(notes, bars),
    bars: tallyBars(notes, bars),
    speed: 1,
    change: null,
    marked: true,
    ...over,
  }
}

afterEach(cleanup)

describe('the rooms in the pseudo-language', () => {
  it('leave no plain English at the door', () => {
    expect(
      plainOn(() => (
        <RoomDoor
          name="Velvet Rehearsal"
          kind={ROOMS.guitar}
          promise={ROOMS.guitarPromise}
          reads={ROOMS.guitarReads}
          sends={ROOMS.sends('phone')}
          parked={{ song: GUITAR.name, bar: 5 }}
          onPick={none}
          onCarryOn={none}
        />
      )),
    ).toEqual([])
  })

  it('leave none in the songs', () => {
    expect(
      plainOn(() => (
        <SongSheet
          isOpen
          close={none}
          songs={[PIANO, { ...PIANO, id: 'mine' }]}
          isOurs={(song) => song.id !== 'mine'}
          parked={{ ...PIANO, leftAt: 9 }}
          currentId={null}
          partOf={() => ROOMS.leftHand}
          filesHint={ROOMS.pianoFiles}
          formats={ROOMS.pianoOpens}
          onPick={none}
          onCarryOn={none}
          onOpenFile={none}
          onRemove={none}
        />
      )),
    ).toEqual([])
  })

  it('leave none where a part or the hands are chosen', () => {
    const parts = GUITAR.song.tracks.filter(isPitchedMidiSongTrack)
    expect(
      plainOn(
        () => (
          <ChooseSheet
            isOpen
            close={none}
            song={GUITAR}
            hands={null}
            parts={parts}
            onHands={none}
            onPart={none}
            onUnderneath={none}
            onPlay={none}
          />
        ),
        GUITAR.song.tracks.map(({ name }) => name),
      ),
    ).toEqual([])
    cleanup()
    const [right, left] = PIANO.song.tracks.filter(isPitchedMidiSongTrack)
    expect(
      plainOn(() => (
        <ChooseSheet
          isOpen
          close={none}
          song={PIANO}
          hands={{ left: left!, right: right! }}
          parts={[]}
          onHands={none}
          onPart={none}
          onUnderneath={none}
          onPlay={none}
        />
      )),
    ).toEqual([])
  })

  it.each<Reading>([
    { file: 'song.mid', found: { parts: 3, bars: 16 } },
    { file: 'song.mid', problem: { why: 'other-kind', kind: 'midi' } },
    { file: 'song.mid', problem: { why: 'damaged' } },
  ])('leave none while a file is read: %o', (reading) => {
    expect(
      plainOn(() => (
        <ReadingCard
          reading={reading}
          opens={ROOMS.guitarOpens}
          onClose={none}
          onPickAnother={none}
        />
      )),
    ).toEqual([])
  })

  it('leave none on a pause', () => {
    expect(
      plainOn(() => <PausePlate bar={9} onFromBar={none} onFromTop={none} />),
    ).toEqual([])
  })

  it.each<[string, RoomResult]>([
    ['with a bar that caught', resultOf(24, { speed: 0.75 })],
    [
      'against the last run',
      resultOf(32, {
        change: { by: 4, since: '2026-12-22T18:00:00.000Z', thenSpeed: 0.5 },
      }),
    ],
    ['with nothing marked', resultOf(0, { marked: false })],
  ])('leave none after a run %s', (_, result) => {
    expect(
      plainOn(() => (
        <RunResult
          result={result}
          unmarked={ROOMS.pianoUnmarked('heard')}
          onPlayBar={none}
          onAgain={none}
        />
      )),
    ).toEqual([])
  })
})

describe('the words built with values', () => {
  it('read as sentences', () => {
    expect(ROOMS.carryOnWith({ song: 'Last Light', bar: 5 })).toBe(
      'Carry on with Last Light, bar 5',
    )
    expect(ROOMS.sinceAt('0.5', { by: '+4', date: '22 December' })).toBe(
      '+4 on your run of 22 December, at half speed',
    )
    expect(ROOMS.partsAdded(1, { date: '22 Dec' })).toBe('1 part, added 22 Dec')
    expect(ROOMS.landed(1)).toBe('1 landed')
  })
})
