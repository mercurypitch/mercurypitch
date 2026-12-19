import { describe, expect, it } from 'vitest'
import { displayTitle } from './title-text'

describe('displayTitle', () => {
  it('binds spaced separators to the words on both sides', () => {
    expect(
      displayTitle('My Moon My Man - Feist | Karaoke Version | KaraFun'),
    ).toBe(
      'My Moon My Man\u00a0-\u00a0Feist\u00a0|\u00a0Karaoke Version\u00a0|\u00a0KaraFun',
    )
    expect(displayTitle('Song \u2013 Artist')).toBe(
      'Song\u00a0\u2013\u00a0Artist',
    )
  })

  it('leaves hyphenated words and plain titles alone', () => {
    expect(displayTitle('Wi-Fi Love')).toBe('Wi-Fi Love')
    expect(displayTitle('AC/DC - Thunderstruck')).toBe(
      'AC/DC\u00a0-\u00a0Thunderstruck',
    )
    expect(displayTitle('Me at the zoo')).toBe('Me at the zoo')
  })
})
