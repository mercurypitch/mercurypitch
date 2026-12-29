// ============================================================
// QR scan payload parser tests
// ============================================================

import { describe, expect, it } from 'vitest'
import { parseScannedRoomTarget } from '../../party-shared/client/qr-scan'

describe('parseScannedRoomTarget', () => {
  const host = 'dev.mercurypitch.com'

  it('accepts same-host guest and host QR links for both Karaoke Party and Party Games', () => {
    expect(
      parseScannedRoomTarget('https://dev.mercurypitch.com/P/ABCD2345', host),
    ).toEqual({ kind: 'url', url: '/P/ABCD2345' })
    expect(
      parseScannedRoomTarget(
        'https://dev.mercurypitch.com/H/abcd-2345/TokEn12345678',
        host,
      ),
    ).toEqual({ kind: 'url', url: '/H/ABCD2345/TokEn12345678' })
    expect(
      parseScannedRoomTarget('https://dev.mercurypitch.com/G/KSHN-K22G/', host),
    ).toEqual({ kind: 'url', url: '/G/KSHNK22G' })
    expect(
      parseScannedRoomTarget(
        'https://dev.mercurypitch.com/GH/KSHNK22G/HostSecret99',
        host,
      ),
    ).toEqual({ kind: 'url', url: '/GH/KSHNK22G/HostSecret99' })
  })

  it('accepts bare 8-character codes with or without hyphens', () => {
    expect(parseScannedRoomTarget('abcd-2345', host)).toEqual({
      kind: 'code',
      code: 'ABCD2345',
    })
    expect(parseScannedRoomTarget('KSHNK22G', host)).toEqual({
      kind: 'code',
      code: 'KSHNK22G',
    })
  })

  it('rejects external hosts, unrelated URLs, and invalid room codes', () => {
    expect(
      parseScannedRoomTarget('https://evil.example/P/ABCD2345', host),
    ).toBeNull()
    expect(
      parseScannedRoomTarget('https://dev.mercurypitch.com/other', host),
    ).toBeNull()
    expect(parseScannedRoomTarget('javascript:alert(1)', host)).toBeNull()
    expect(parseScannedRoomTarget('TOO-SHORT', host)).toBeNull()
    expect(parseScannedRoomTarget('', host)).toBeNull()
  })
})
