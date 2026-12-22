// ============================================================
// Before every test in this app's suite
// ============================================================
//
// Whether the API is worth asking is the page's state (src/db/api-reachability.ts
// at the repo root), and a test file is one page: a test whose request got no
// answer would leave the API refused for every test after it in that file.
// Each test starts with the API reachable, as the web suite's do
// (src/tests/setup-common.ts).
//
// The app language is the page's state too (src/lib/i18n/locale.ts): after
// each test it is English again with no translation registered, so a test
// that switches language cannot reach the next one.
//
// A walk in the pseudo-language finds each number that code wrote by hand.
// One whose screen still has some is on a list, by its file, with why
// (src/tests/helpers/numbers-by-hand.ts at the repo root).

import { afterEach, beforeAll, beforeEach } from 'vitest'
import { resetApiReachabilityForTests } from '@/db/api-reachability'
import { leaveNumbersByHand, resetLocaleForTests } from '@/lib/i18n/testing'
import { NUMBERS_BY_HAND } from '@/tests/helpers/numbers-by-hand'

// eslint-disable-next-line no-empty-pattern -- vitest asks for a pattern here, and nothing in it is needed
beforeAll(({}, { file }) => {
  leaveNumbersByHand(NUMBERS_BY_HAND[`apps/mercurypitch/${file.name}`])
})

beforeEach(() => {
  resetApiReachabilityForTests()
})

afterEach(resetLocaleForTests)
