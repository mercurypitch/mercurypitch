import { addConsoleLog } from '@/stores/console-store'
import { requestUpdateCheck } from './pwa-service-worker'
import { exposeForE2E } from './test-utils'

function messageOf(reason: unknown): string {
  return reason instanceof Error
    ? reason.message
    : typeof reason === 'string'
      ? reason
      : typeof reason === 'object' && reason !== null && 'message' in reason
        ? String((reason as { message: unknown }).message)
        : ''
}

/**
 * A fetch() that can't reach the server rejects with a TypeError whose message
 * is browser-specific: "NetworkError when attempting to fetch resource"
 * (Firefox), "Failed to fetch" (Chrome/Edge), "Load failed" (Safari). These
 * mean the backend is unreachable (offline / worker down / CORS-blocked), which
 * is a degraded-but-expected state — not an app crash. We warn instead of error
 * and swallow the rejection so it never surfaces as "Uncaught (in promise)".
 */
/**
 * Whether a failure is the network being unavailable rather than the app being
 * broken. Exported because AppErrorBoundary installs a second listener on the
 * same events and must reach the same verdict — calling preventDefault() here
 * does not stop that listener running (only stopImmediatePropagation would),
 * so both filters have to agree or an offline blip shows a crash screen.
 */
export function isNetworkError(reason: unknown): boolean {
  // A call to the API that had no answer by its deadline (ApiDeadlineError,
  // src/db/api-fetch.ts), or that was not sent because a recent one had none
  // (ApiUnreachableError), is the same state: the backend is out of reach.
  // They are recognised by name, so this module does not import api-fetch.ts
  // and the notification store behind it.
  if (
    reason instanceof Error &&
    (reason.name === 'ApiDeadlineError' ||
      reason.name === 'ApiUnreachableError')
  ) {
    return true
  }
  return /NetworkError when attempting to fetch|Failed to fetch|Load failed/i.test(
    messageOf(reason),
  )
}

/**
 * Whether a failure means "the build this page is running is not the one the
 * origin serves any more" rather than "the app is broken". A deploy replaces
 * every hashed chunk at once, so a page that outlived one asks for files that
 * are gone, and the host answers them two ways:
 *
 * - it 404s, or the import simply fails → "failed to fetch dynamically imported
 *   module" (Chrome), "error loading dynamically imported module" (Firefox),
 *   "Importing a module script failed" (Safari), "Unable to preload CSS for"
 *   (Vite, for the stylesheet a chunk needs);
 * - `not_found_handling: "single-page-application"` answers with index.html and
 *   a 200 → the browser parses HTML as JavaScript and throws a SyntaxError
 *   naming the `<`.
 *
 * Neither is an application bug, and neither is fixed by anything the user can
 * do in the page — only by moving to the current build. So: no CrashModal, and
 * an immediate update check, which is what raises the reload prompt.
 *
 * The `<` patterns also catch JSON.parse of an HTML error page. That is a
 * deploy or gateway problem too, and treating it as "not a crash, check for an
 * update" is the right call for it as well.
 */
export function isStaleBuildError(reason: unknown): boolean {
  return /failed to fetch dynamically imported module|error loading dynamically imported module|importing a module script failed|unable to preload css for|unexpected token '<'|unexpected token: '<'|expected expression, got '<'/i.test(
    messageOf(reason),
  )
}

/**
 * Initializes global error and unhandled rejection handlers.
 * Also hooks into console.log/error/warn/info to capture logs for E2E testing
 * and for the developer console log component.
 */
export function initGlobalErrorHandlers(): void {
  if (typeof window === 'undefined') return

  window.addEventListener('error', (e: ErrorEvent) => {
    // Ignore benign ResizeObserver loop errors (see AppErrorBoundary.tsx)
    const msg = e.message ?? ''
    if (msg.includes('ResizeObserver')) {
      e.preventDefault()
      return
    }
    // Checked before the network filter: "Failed to fetch dynamically imported
    // module" matches both, and only this branch asks for the update that
    // actually fixes it.
    if (isStaleBuildError(e.error) || isStaleBuildError(msg)) {
      console.warn(
        '[pwa] this build is no longer served; checking for an update:',
        msg,
      )
      requestUpdateCheck()
      e.preventDefault()
      return
    }
    if (isNetworkError(e.error) || isNetworkError(msg)) {
      console.warn('[net] request failed (backend unreachable / offline):', msg)
      e.preventDefault()
      return
    }
    const errorMsg = e.error !== null ? e.error : e.message
    console.error('Global error:', errorMsg)
    exposeForE2E('__globalError', errorMsg)
  })

  window.addEventListener('unhandledrejection', (e: PromiseRejectionEvent) => {
    if (isStaleBuildError(e.reason)) {
      console.warn(
        '[pwa] this build is no longer served; checking for an update:',
        messageOf(e.reason),
      )
      requestUpdateCheck()
      e.preventDefault()
      return
    }
    if (isNetworkError(e.reason)) {
      // Degraded-but-expected: warn, and swallow so it isn't "Uncaught".
      console.warn(
        '[net] request failed (backend unreachable / offline):',
        e.reason instanceof Error ? e.reason.message : e.reason,
      )
      e.preventDefault()
      return
    }
    console.error('Unhandled promise rejection:', e.reason)
    exposeForE2E('__globalError', e.reason)
  })

  // Capture console logs for E2E debugging and the in-app developer console
  const logs: { type: string; args: string[] }[] = []
  exposeForE2E('__consoleLogs', logs)

  const oldLog = console.log
  console.log = (...args) => {
    logs.push({
      type: 'log',
      args: args.map((a) => String(a)),
    })
    if (logs.length > 500) logs.splice(0, logs.length - 500)
    addConsoleLog('log', args)
    oldLog(...args)
  }

  const oldError = console.error
  console.error = (...args) => {
    logs.push({
      type: 'error',
      args: args.map((a) => String(a)),
    })
    if (logs.length > 500) logs.splice(0, logs.length - 500)
    addConsoleLog('error', args)
    oldError(...args)
  }

  const oldWarn = console.warn
  console.warn = (...args) => {
    logs.push({
      type: 'warn',
      args: args.map((a) => String(a)),
    })
    if (logs.length > 500) logs.splice(0, logs.length - 500)
    addConsoleLog('warn', args)
    oldWarn(...args)
  }

  const oldInfo = console.info
  console.info = (...args) => {
    logs.push({
      type: 'info',
      args: args.map((a) => String(a)),
    })
    if (logs.length > 500) logs.splice(0, logs.length - 500)
    addConsoleLog('info', args)
    oldInfo(...args)
  }

  console.log('global-error-handler: Handlers installed')
}
