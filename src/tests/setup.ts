// Setup for the `jsdom` Vitest project: the shared doubles, plus the DOM
// matchers that only make sense against a document.
import { afterAll, afterEach } from 'vitest'
import './setup-common'
import '@testing-library/jest-dom'
import { resetLocaleForTests } from '@/lib/i18n/testing'
import { watchTimers } from './end-timers'

// Every test starts in English with no translation registered: a test that
// switches the app language cannot reach the next one.
afterEach(resetLocaleForTests)

// What a file leaves running ends with it, while its document still stands.
afterAll(watchTimers())
