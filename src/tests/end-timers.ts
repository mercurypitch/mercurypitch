// ============================================================
// Timers a test file leaves running, ended with the file
// ============================================================
//
// A played note of a lesson's drawing sets a real timer for its end, and a
// test that checks what the note drew is over long before the note is. Left
// running, the timer fires after Vitest has taken the file's document away:
// "document is not defined", and the whole unit job fails with every test
// passed (main on 22 December 2026, #1948 on 1 January 2027: 18 minutes for
// a second try each time). Nothing a file started has a reader once its last
// test is done, so the file's end is the timers' end as well.
//
// `setTimeout` and `setInterval` are watched through a proxy, so whatever
// else they carry (Node's `promisify` hook) stays on them, and fake timers
// replace and restore the watched ones as they would the real ones.

type Started = ReturnType<typeof setTimeout>

const WATCHED = ['setTimeout', 'setInterval'] as const

/**
 * Watches every timer started from now on. The returned function clears
 * those still running, puts the real functions back and says how many
 * timers it had seen started.
 */
export function watchTimers(): () => number {
  const started: Started[] = []
  // Kept now: a file may end with its fake timers, and their own clear, on.
  const clear = globalThis.clearTimeout
  const watches = WATCHED.map((name) => {
    const real = globalThis[name]
    const watched = new Proxy(real, {
      apply(target, self, args) {
        const timer = Reflect.apply(target, self, args) as Started
        started.push(timer)
        return timer
      },
    })
    Object.assign(globalThis, { [name]: watched })
    return { name, real, watched }
  })
  return () => {
    for (const { name, real, watched } of watches) {
      // Fake timers still on are left to whoever turned them on.
      if (globalThis[name] === watched)
        Object.assign(globalThis, { [name]: real })
    }
    // One that has fired already is cleared for nothing, which is harmless.
    for (const timer of started) clear(timer)
    return started.length
  }
}
