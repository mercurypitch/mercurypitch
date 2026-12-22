import { describe, expect, it } from 'vitest'
import { shareOrigin } from './share-origin'

const at = (hostname: string) => ({ hostname, origin: `https://${hostname}` })

describe('shareOrigin', () => {
  it('sends a link made on the public site, or on a desk, to the public site', () => {
    for (const host of ['mercurypitch.com', 'localhost', '192.168.1.20']) {
      expect(shareOrigin(at(host))).toBe('https://mercurypitch.com')
    }
    expect(shareOrigin(undefined)).toBe('https://mercurypitch.com')
  })

  it('keeps a link made on dev or a preview where it can be opened', () => {
    for (const host of ['dev.mercurypitch.com', 'pr-9.example.workers.dev']) {
      expect(shareOrigin(at(host))).toBe(`https://${host}`)
    }
  })
})
