import { describe, expect, it } from 'vitest'
import { withoutPhoneNumbers } from './phone-number'

const without = (text: string): string =>
  withoutPhoneNumbers(text).replace(/\s+/g, ' ').trim()

// Numbers from the ranges kept free for examples, or made up.
describe('phone numbers in a name', () => {
  it.each([
    '0915550100',
    '091 555 0100',
    '091/555-0100',
    '091- 555- 2010',
    '01 555 0100',
    '+385 91 555 0100',
    '+385 (0)91 5550-100',
    '00385 91 555 0100',
    '(555) 010-0199',
    '(555)010-0199',
    '555-010-0199',
    '1-555-010-0199',
    '(555) 010-2019',
    '06 12 34 56 78',
    '612 345 678',
    '138 0013 8000',
    '98765 43210',
    '(11) 98765-4321',
    '6123 4567',
    '0915550100 20240101 1530',
  ])('takes out "%s"', (number) => {
    expect(without(`Ana Lane ${number}`)).toBe('Ana Lane')
    expect(without(`${number} Ana Lane`)).toBe('Ana Lane')
    expect(without(`Ana Lane ${number} 1080p`)).toBe('Ana Lane 1080p')
    expect(without(`Ana Lane ${number} 320 kbps`)).toBe('Ana Lane 320 kbps')
  })

  it.each([
    'Ada Lane - 1-800-273-8255',
    'Ada Lane - 1-800-273-8255 1080p',
    'Ada Lane - 1-800-273-8255 320kbps',
    'Ada Lane - 1-800-273-8255 320 kbps',
    'Ada Lane - 1-800-273-8255 320',
    'Ada Lane - +1-800-273-8255',
    'Ada Lane - 1 800 273 8255',
    'Ada Lane - 867-5309',
    '01 867-5309 - Jenny',
    'Ada Lane - 1999 (2019 Remaster)',
    '01 1999 2019 Ada Lane',
    'Ada Lane - 24-7-365',
    'Ada Lane - 10 000 Hills',
    'Ada Lane - 99 Hills 320 kbps 44100 hz',
    'Ada Lane - Hill 2024-01-01 15.30',
  ])('leaves "%s" as it is', (name) => {
    expect(without(name)).toBe(name)
  })

  it('leaves the quality after a date', () => {
    expect(without('Ada Lane - Hill 20240101 1080p')).toBe(
      'Ada Lane - Hill 1080p',
    )
    expect(without('Ada Lane - Hill 20240101 1530')).toBe('Ada Lane - Hill')
  })
})
