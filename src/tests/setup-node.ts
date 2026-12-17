// Setup for the `node` Vitest project: the shared doubles only.
//
// No `@testing-library/jest-dom` — its matchers assert against a document,
// and a test that needs one belongs in the jsdom project instead.
import { afterEach } from 'vitest'
import './setup-common'
import { resetLocaleForTests } from '@/lib/i18n/testing'

// Every test starts in English with no translation registered: a test that
// switches the app language cannot reach the next one.
afterEach(resetLocaleForTests)
