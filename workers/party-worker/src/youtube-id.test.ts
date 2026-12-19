import { describe, expect, it } from 'vitest'
import { looksLikeLink, parseYouTubeVideoId } from './youtube-id'

const ID = 'dQw4w9WgXcQ'

describe('parseYouTubeVideoId', () => {
  it.each([
    `https://www.youtube.com/watch?v=${ID}`,
    `https://youtu.be/${ID}?si=Ab12Cd34Ef56Gh78`,
    `https://m.youtube.com/watch?v=${ID}&t=42s`,
    `https://music.youtube.com/watch?v=${ID}&list=RDAMVM${ID}`,
    `https://www.youtube.com/shorts/${ID}`,
    `https://www.youtube.com/embed/${ID}?start=3`,
    `https://www.youtube-nocookie.com/embed/${ID}`,
    `https://www.youtube.com/live/${ID}`,
    `https://www.youtube.com/watch?list=PL1234567890&v=${ID}&index=2`,
    `youtube.com/watch?v=${ID}`,
    `Sing this one with me: https://youtu.be/${ID}?si=x tonight`,
    ID,
  ])('finds the id in %s', (input) => {
    expect(parseYouTubeVideoId(input)).toBe(ID)
  })

  it.each([
    `https://notyoutube.com/watch?v=${ID}`,
    `https://my-youtube.com/watch?v=${ID}`,
    'https://www.youtube.com/@singkingkaraoke',
    'https://www.youtube.com/playlist?list=PL1234567890',
    'https://vimeo.com/123456789',
    'bohemian rhapsody',
    '',
  ])('finds no id in %s', (input) => {
    expect(parseYouTubeVideoId(input)).toBeNull()
  })
})

describe('looksLikeLink', () => {
  it('tells a pasted link from a typed song name', () => {
    expect(looksLikeLink(`https://youtu.be/${ID}`)).toBe(true)
    expect(looksLikeLink('www.youtube.com/watch')).toBe(true)
    expect(looksLikeLink('dancing queen abba')).toBe(false)
  })
})
