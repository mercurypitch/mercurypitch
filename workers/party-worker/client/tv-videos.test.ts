import { expect, it } from 'vitest'
import { createVideos } from './tv-videos'

/** YouTube's word for "not here", whatever the reason. */
const REFUSED = 150
const GONE = 100

it('takes one refused video for that video', () => {
  const videos = createVideos()
  expect(videos.onFailed(REFUSED)).toBe(false)
  videos.onPlaying()
  expect(videos.onFailed(REFUSED)).toBe(false)
  expect(videos.areRefused()).toBe(false)
})

it('takes two in a row for all of them, before any has played', () => {
  const videos = createVideos()
  videos.onFailed(REFUSED)
  expect(videos.onFailed(REFUSED)).toBe(true)
  expect(videos.areRefused()).toBe(true)
})

it('takes three for that once one has played here', () => {
  const videos = createVideos()
  videos.onPlaying()
  expect(videos.onFailed(REFUSED)).toBe(false)
  expect(videos.onFailed(REFUSED)).toBe(false)
  expect(videos.onFailed(REFUSED)).toBe(true)
})

it('doesn’t count a video that is gone, or a link that is none', () => {
  const videos = createVideos()
  videos.onFailed(GONE)
  videos.onFailed(2)
  videos.onFailed(GONE)
  expect(videos.areRefused()).toBe(false)
  expect(videos.onFailed(REFUSED)).toBe(false)
})

it('tries one more when somebody asks, and believes the first answer', () => {
  const videos = createVideos()
  videos.onFailed(REFUSED)
  videos.onFailed(REFUSED)
  videos.tryAgain()
  expect(videos.areRefused()).toBe(false)
  expect(videos.onFailed(REFUSED)).toBe(true)
  videos.tryAgain()
  videos.onPlaying()
  expect(videos.onFailed(REFUSED)).toBe(false)
})
