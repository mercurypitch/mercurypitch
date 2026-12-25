// ============================================================
// Highway check: the frame-rate screen as a page (/highway-check)
// ============================================================
//
// For a phone's own browser, on a pull request's preview or the dev site.
// vite.config.ts builds highway-check.html in development mode alone, so
// mercurypitch.com has no such page. The phone app opens the same screen from
// Developer and never loads this file.

import { render } from 'solid-js/web'
import { initDeviceTier } from '@/lib/device-tier'
import { HighwayCheck } from './HighwayCheck'

// Before the first run: the third one is held to what this says.
initDeviceTier()

const root = document.getElementById('root')
if (root) render(() => <HighwayCheck />, root)
