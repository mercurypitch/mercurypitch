// ============================================================
// The browser refused the microphone, in one of Merc's rooms, the messages
// ============================================================
//
// TRANSLATOR NOTE. In a room of an exercise Merc, the website's small mascot,
// teaches one to sing. Somebody starts, and the browser does not let the
// website have the microphone. This line stands over the button "Try again",
// so it does not say that itself. The phone app has a line of its own for it
// (`micRefused` in room-kit.messages.ts). "Merc" is a name and stays.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  refused:
    "Merc needs the microphone to hear you. Allow it in your browser's site settings.",
} as const

export type MicRefusedMessages = typeof EN

export const MIC_REFUSED = /* @__PURE__ */ defineCopy('i18n:mic-refused', EN)
