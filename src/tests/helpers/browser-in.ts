// ============================================================
// An English page in a browser that writes its dates another way
// ============================================================
//
// Some prices and days are left to the browser: `Intl` is asked with no
// language named, and writes them as the browser's own does. The tests run
// in one that writes American English, where that and a page that names its
// language look alike. This puts another in its place until the mocks are
// restored.

import { vi } from 'vitest'

/** The browser's own language is `tag` from here on. */
export function browserIn(tag: string): void {
  const { DateTimeFormat, NumberFormat } = Intl
  vi.spyOn(Intl, 'NumberFormat').mockImplementation(
    function (locales, options) {
      return new NumberFormat(locales ?? tag, options)
    },
  )
  vi.spyOn(Intl, 'DateTimeFormat').mockImplementation(
    function (locales, options) {
      return new DateTimeFormat(locales ?? tag, options)
    },
  )
  vi.spyOn(Date.prototype, 'toLocaleDateString').mockImplementation(function (
    this: Date,
    locales,
    options,
  ) {
    return new DateTimeFormat(locales ?? tag, options).format(this)
  })
}
