// ============================================================
// The Piano and Guitar rooms as a page (/instrument-rooms)
// ============================================================
//
// For a phone's own browser, on a pull request's preview or the dev site,
// before there is a test build of the app with the rooms in it. The rooms are
// the app's own; the header over them stands in for the shell's, off the same
// controls a room registers there. vite.config.ts builds
// instrument-rooms.html in development mode alone.

import { render } from 'solid-js/web'
import '@/styles/app.css'
import '@/styles/mobile-kit.css'
import { initDeviceTier } from '@/lib/device-tier'
import { initTheme } from '@/stores/theme-store'
import { RoomsPage } from './RoomsPage'

initDeviceTier()
initTheme()

const root = document.getElementById('rooms')
if (root) render(() => <RoomsPage />, root)
