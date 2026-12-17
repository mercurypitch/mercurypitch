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

import { afterEach, beforeEach } from 'vitest'
import { resetApiReachabilityForTests } from '@/db/api-reachability'
import { resetLocaleForTests } from '@/lib/i18n/testing'

beforeEach(() => {
  resetApiReachabilityForTests()
})

afterEach(resetLocaleForTests)
