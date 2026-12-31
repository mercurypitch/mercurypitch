// ============================================================
// Ear Quiz — standalone entry point (ear-quiz.html).
//
// A separate Vite entry, not a room of the main app: people arrive
// from a friend's link on a phone, so it mounts its own small tree
// and imports none of the app shell. The Ear Lab's instruments come
// after the first paint (quiz-stage.ts).
// ============================================================

// quiet-console comes before every app module: it silences production
// console narration before anything can log (src/lib/quiet-console.ts).
import { render } from 'solid-js/web'
import '@/lib/quiet-console'
import '@fontsource-variable/inter'
import '@fontsource-variable/outfit'
import './ear-quiz.css'
import { setupConsent } from '@/components/ConsentBanner'
import { armDeveloperConsole } from '@/components/developer-console-arming'
import { inPageLanguage } from '@/lib/i18n/page-language'
import { EAR_QUIZ } from './ear-quiz.messages'
import { EarQuizApp } from './EarQuizApp'

// The dev build's on-page console, for a bug only a phone has
// (`pnpm run dev:portable`). The flag folds it out of every other build.
if (import.meta.env.VITE_PORTABLE_CONSOLE === 'true') {
  void import('@/components/PortableConsole').then((m) =>
    m.setupPortableConsole(),
  )
}

// The shipping in-app console, toggled from Settings' danger zone. Nothing of
// it loads until somebody has turned it on.
armDeveloperConsole()

// Consent Mode and the cookie banner before any tag loads.
setupConsent()

const root = document.getElementById('root')
if (root) {
  inPageLanguage(
    'ear-quiz',
    () => {
      render(() => <EarQuizApp />, root)
    },
    () => `${EAR_QUIZ.title} | ${EAR_QUIZ.cardBrand}`,
  )
}
