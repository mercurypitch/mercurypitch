// ============================================================
// The native onboarding, walked against the built bundle
// ============================================================
//
// A new install (no onboarding flag, no welcome) opens the alley's Sing
// door, and the onboarding comes up over the Sing room: the rail out of the
// way, the room held under it, Merc's hello, the labelled example line and
// the mic. Before all that, the alley's beat 1: Merc on the cobbles, clear
// of every door, his hello, and the open doors lit in turn.
//
// THE RUN GOES ON BY ITSELF where there is nothing to choose. The probe's
// fake voice (its tone file) sings one note, on one tap of the mic, which
// says it listens and stops by itself; the note is named, and the range
// comes up on the mic already open. Merc says what to do and shows each slide
// before the singer's, two slides over the tone file's three notes, and a range
// is measured between two of them, the pins and the voiceprint kept; the card
// comes by itself, its twin found. Find my range again and Skip on it bring
// the same card back. Keep my voiceprint brings Keep (beat 7) over the
// layer, the voiceprint on it, and the anonymous identity is asked for as it
// opens and not before (S7b E11). Its Not now brings the sung line (beat 8):
// Merc sings it by himself, the mic shut, then waits; on a tap the count,
// four to one, then the probe's voice, and a score the lane agrees with.
// Continue brings the last beat, with no Cloud offer (beat 9) before it:
// that opens only with the store's price in hand, and a browser has no store
// to give one. Pitch is one part of singing, and three doors: the Warm-up's
// lands on its path, which draws in, Merc hopping beside its first stop, and
// the Sing room waits under it until Back brings it up, live.
//
// What Merc says aloud is followed from each recording's file to its start on
// the page's clock: his ask, each slide, the card, the melody, how it went and
// the last step, once each and in that order, and never while it is the
// singer's turn, on any walk.
//
// Skip, top right, goes past one step to the next, and is away until the mic
// is answered, as the screen before the system's alert has no way past it.
// Each beat gives way to the next by a View Transition, or by a cross-fade
// where a sheet comes up with it. The funnel's counts go out as the beats
// pass (S7b §7), and no Google tag loads. Then, each on an install of its
// own:
//
//   Skip on the range   Merc's word, the line, then Keep, its "Find your
//                       range first" run in the layer and Keep again with
//                       the voiceprint, on an install held out of the offer;
//                       the last beat's Ear Lab door
//   Skip all the way    a skip on every step, to the last beat's Karaoke door
//   from Keep           Settings' Keep, "Find your range first" (the range on
//                       its own, Keep again), the first note then ending on
//                       the range kept; Skip on the line, and the way out to
//                       the alley
//   nothing heard       a mic that hears nothing: Skip asks first, "Skip your
//                       voiceprint?", the focus on Keep going, then Yes,
//                       skip: the alley
//   Not now             Back on a named note: the same question, the run held
//                       under it, then Yes, skip: the alley
//   Back                before the mic's alert, on an install held out of the
//                       offer: the same question, Back over it keeping the
//                       beat, then Yes, skip: the alley, nothing marked
//   refused             a refused microphone, Merc saying why, whose Continue
//                       without the mic lands on the alley with no offer; and
//                       Skip after a refusal (the alley, no offer, nothing
//                       asked; S7b E5)
//
// Every visible part is measured on each frame: inside the screen, apart
// from one another, and every control at least 44 px. With --shots, each
// screen is shot once, after its motion has played out. `--onboarding-frame
// 390x844` walks one frame, and `--onboarding-walk Back` one walk.
//
// Only on a build with the onboarding (NATIVE_ONBOARDING, the import
// switch: `kit.importing`); probe-bundle.mjs decides, owns the browser and
// passes its helpers in. Every other walk starts past the onboarding (its
// seed sets the flag done); this one takes the flag away again.

const LAYER = '[data-testid="native-onboarding"]'
const LINE = '[data-testid="onboarding-line"]'
const MIC = '[data-testid="onboarding-mic"]'
const NOTE = '[data-testid="onboarding-note"]'
/** Under the mic: what it is doing, and that it stops by itself. */
const MIC_CAPTION = '[data-testid="onboarding-mic-caption"]'
const STOPS_ITSELF = '[data-testid="onboarding-stops-itself"]'
/** The reveal's, and the first note's on a phone that keeps a range. */
const FIND_RANGE = '[data-testid="onboarding-find-range"]'
/** Top right on every beat: past this step, to the next (LayerTop.tsx). */
const SKIP = '[data-testid="onboarding-skip"]'
/** Top left: how far along the run is. */
const STEPS = '[data-testid="onboarding-steps"]'
/** What the two pins mean, once the range is measured. */
const RANGE_MEANING = '[data-testid="onboarding-range-meaning"]'
const PIN_LOW = '[data-testid="onboarding-pin-low"]'
const PIN_HIGH = '[data-testid="onboarding-pin-high"]'
const CARD_RANGE = '[data-testid="onboarding-card-range"]'
const TWIN = '[data-testid="onboarding-twin"]'
/** The turning card's own stage, and the line under its heading at rest. */
const TURNING = '[data-testid="twin-reveal"]'
const TURNED = `${TURNING}[data-done="on"]`
/** The way on, on whichever of the two reveals is up, and on the line. */
const CONTINUE =
  '[data-testid="onboarding-continue"], [data-testid="twin-reveal-go"]'
const SEE_SAVED = '[data-testid="onboarding-see-saved"]'
const KEEP = '[data-testid="account-offer"]'
const KEEP_NOT_NOW = '[data-testid="keep-not-now"]'
/** The question Not now and Back ask before the first run goes. */
const ASK = '[data-testid="confirm-overlay"]'
const ASK_KEEP = '[data-testid="confirm-cancel"]'
const ASK_SKIP = '[data-testid="confirm-delete"]'
const ASK_TITLE = 'Skip your voiceprint?'
/** Merc's word on a range left for later. */
const SKIPPED = "No problem. Let's sing a line instead."
const OPEN_SETTINGS = '[data-testid="mic-open-settings"]'
const KEEP_FIND_RANGE = '[data-testid="keep-find-range"]'
/** Beat 8, the sung line (LineView.tsx), and its score. */
const SUNG = '[data-testid="onboarding-sung-line"]'
const SUNG_SCORE = '[data-testid="onboarding-sung-score"]'
const HEAR_AGAIN = '[data-testid="onboarding-hear-again"]'
const OTHER_TUNE = '[data-testid="onboarding-other-tune"]'
/** The last beat (NextView.tsx): its doors, and its way out. */
const NEXT_TITLE = 'Pitch is one part of singing'
const ALL_ROOMS = '[data-testid="onboarding-all-rooms"]'
const doorTo = (room) => `[data-testid="onboarding-door-${room}"]`
/** Its doors in order, by where each leads, and what each says. */
const DOORS = [
  ['warm-up', 'Warm up'],
  ['ear-lab', 'Train your ear'],
  ['karaoke', 'Sing karaoke'],
]
/** Beat 9: the shell's Cloud offer, paywall B (CloudOffer.tsx). */
const OFFER = '[role="dialog"][aria-label="Sing your own songs"]'
/** This install's beat 9 group, and its once-an-install mark. */
const OFFER_GROUP = 'mp:onboarding-offer-group'
const OFFER_SHOWN = 'mp:onboarding-cloud-offer'
/** The anonymous identity's request (auth-service.ts, S7b E11). */
const MINT = '/api/auth/anonymous'
const FLAG = 'mp:native-onboarding'
/** The funnel's sink (src/lib/funnel.ts, analytics.ts): names only. */
const FUNNEL = '/api/mirror/event'
/** Any Google tag, which the native build never loads (main.tsx). */
const GOOGLE = /googletagmanager|google-analytics|googleadservices|doubleclick/u
/** Beat 1, Merc's welcome in the alley (AlleyGuide.tsx). */
const GUIDE = '[data-testid="alley-guide"]'
const HELLO = "Hi, I'm Merc."
/** His second line, once the doors have lit: where a new singer starts. */
const START_HERE = 'Start here: the Sing room.'
/**
 * The open doors he points at, lit in turn, the last of them the Sing door,
 * which stays lit for as long as he is there (AlleyGuide.tsx START_DOOR):
 * the alley's `data-lit` changes three times, and then no more.
 */
const LIT_IN_TURN = ['ear', 'karaoke', 'sing']
/** The Warm-up's path, behind the last beat's first door (WarmUpPath.tsx). */
const PATH = '[data-testid="warm-up-path"]'
const WITHOUT_MIC = '[data-testid="onboarding-without-mic"]'
/** Where this phone keeps its voiceprints (voiceprint-service.ts). */
const VOICEPRINTS = 'mercurypitch.voiceprints.v1'

/**
 * A slide runs up to eight seconds from its onset (range-take.ts), and the
 * tone file never pauses long enough to end one sooner, so two take about
 * twenty seconds, Merc's own slide before each a few more; more again on a
 * page that draws few frames.
 */
const RANGE_TIMEOUT_MS = 60_000

/**
 * The line: Merc sings it (7.7 s) once it has come and his voice has loaded;
 * then, from the tap, the mic, the count, the singer's 7.7 s and a tail.
 * About 12 s each; more on a page that draws few frames.
 */
const LINE_TIMEOUT_MS = 60_000

/** What a range kept by nobody yet is offered as, on Keep (keep.messages.ts). */
const FIND_RANGE_FIRST = 'Find your range first. About 20 seconds.'

/** A phone, a small phone, an iPad upright and an iPad on its side. */
export const ONBOARDING_FRAMES = [
  { width: 390, height: 844 },
  { width: 360, height: 640 },
  { width: 820, height: 1180 },
  { width: 1180, height: 820 },
]

/**
 * A note, from the mic opening: held for about a second (first-note.ts), and
 * the tone file never leaves a gap of half of one. The rest is a page that
 * draws few frames.
 */
const NOTE_TIMEOUT_MS = 8_000

/** The note names the tone file can be heard as (writeToneWav). */
const TONE_NOTES = ['A4', 'C5', 'E5']

/**
 * Runs after the probe's seed: a new install, once per page load, in the
 * beat 9 group the walk names (never drawn at random here), not offered
 * the Cloud offer yet.
 */
function fresh({ flag, group, groupKey, shownKey }) {
  try {
    localStorage.removeItem(flag)
    localStorage.removeItem('pitchperfect_native_welcome_seen')
    localStorage.removeItem('pitchperfect_sing_mic_granted')
    localStorage.setItem(groupKey, group)
    localStorage.removeItem(shownKey)
  } catch {
    /* storage blocked: the walk fails on the flag and says so */
  }
}

/** A microphone that is refused, as the denied walk in probe-bundle.mjs. */
function refuseMic() {
  if (navigator.mediaDevices === undefined) return
  navigator.mediaDevices.getUserMedia = () => {
    const error = new Error('Permission denied')
    error.name = 'NotAllowedError'
    return Promise.reject(error)
  }
}

/** A microphone that opens and hears nothing: a stream with no source. */
function silentMic() {
  if (navigator.mediaDevices === undefined) return
  navigator.mediaDevices.getUserMedia = async () => {
    const audio = new AudioContext()
    return audio.createMediaStreamDestination().stream
  }
}

/**
 * What happens too fast to poll: the doors lit for Merc's welcome, in
 * order, and the path drawing in as it is pushed.
 */
function watch() {
  window.__mpLit = []
  window.__mpDrawIn = 0
  const drawsIn = (node) =>
    node instanceof Element &&
    (node.matches('[data-draw="in"]') ||
      node.querySelector('[data-draw="in"]') !== null)
  const trackIn = (node) =>
    node instanceof Element
      ? node.matches('[data-testid="warm-up-merc-track"]')
        ? node
        : node.querySelector('[data-testid="warm-up-merc-track"]')
      : null
  new MutationObserver((records) => {
    for (const record of records) {
      const target = record.target
      if (record.type === 'childList') {
        for (const node of record.addedNodes) {
          if (drawsIn(node)) window.__mpDrawIn += 1
          // Where Merc stands as the path first draws him: the floor.
          const track = trackIn(node)
          if (track !== null && window.__mpMercFrom === undefined) {
            window.__mpMercFrom = track.style.transform
          }
        }
      } else if (record.attributeName === 'data-lit') {
        window.__mpLit.push(target.getAttribute('data-lit') ?? '')
      } else if (drawsIn(target)) {
        window.__mpDrawIn += 1
      }
    }
  }).observe(document, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['data-lit', 'data-draw'],
  })
}

/**
 * What Merc says aloud, as the page plays it: a recording is followed from its
 * file to its decode to its start, so this is what went to the speaker and
 * when, not what the app meant to say. And any time he was still on well into
 * the singer's turn: the mic hears whatever the phone plays. The moment let by
 * is a tap's, which takes him off as it opens the mic, and the take waits for.
 */
function listenToMerc() {
  window.__mpSpoken = []
  window.__mpSpokeOver = []
  const lineOf = new WeakMap()
  const read = window.fetch
  window.fetch = async (...asked) => {
    const response = await read.apply(window, asked)
    const url = String(asked[0]?.url ?? asked[0])
    const line = /merc-onboarding-([a-z-]+)-[\w-]{8}\.mp3$/u.exec(url)?.[1]
    if (line !== undefined) {
      const bytes = response.arrayBuffer.bind(response)
      response.arrayBuffer = async () => {
        const file = await bytes()
        lineOf.set(file, line)
        return file
      }
    }
    return response
  }
  const decode = BaseAudioContext.prototype.decodeAudioData
  BaseAudioContext.prototype.decodeAudioData = async function (file, ...rest) {
    const line = lineOf.get(file)
    const buffer = await decode.call(this, file, ...rest)
    if (line !== undefined) lineOf.set(buffer, line)
    return buffer
  }
  const onPage = (ctx, at) =>
    performance.now() + Math.max(0, at - ctx.currentTime) * 1000
  const takeOf = new WeakMap()
  const { start, stop } = AudioBufferSourceNode.prototype
  AudioBufferSourceNode.prototype.start = function (when = 0, ...rest) {
    const line = this.buffer === null ? undefined : lineOf.get(this.buffer)
    if (line !== undefined) {
      const from = onPage(this.context, when)
      const take = { line, from, to: from + this.buffer.duration * 1000 }
      takeOf.set(this, take)
      window.__mpSpoken.push(take)
    }
    return start.call(this, when, ...rest)
  }
  AudioBufferSourceNode.prototype.stop = function (when = 0) {
    const take = takeOf.get(this)
    if (take !== undefined) {
      take.to = Math.min(take.to, onPage(this.context, when))
    }
    return stop.call(this, when)
  }
  const theirs = () =>
    window.mpOnboarding?.().phase === 'listen' ||
    ['down', 'up'].includes(window.mpOnboardingRange?.().phase) ||
    window.mpOnboardingLine?.().phase === 'turn'
  let since = null
  setInterval(() => {
    if (!theirs()) {
      since = null
      return
    }
    const now = performance.now()
    since ??= now
    const on = window.__mpSpoken.find(({ from, to }) => now > from && now < to)
    if (on === undefined || now - since < 150) return
    if (!window.__mpSpokeOver.includes(on.line)) {
      window.__mpSpokeOver.push(on.line)
    }
  }, 50)
}

async function boot(
  browser,
  args,
  frame,
  kit,
  { refuse = false, silent = false, group = 'offer' } = {},
) {
  const context = await kit.isolate(
    await browser.newContext({
      viewport: frame,
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
      colorScheme: args.theme,
      permissions: refuse ? [] : ['microphone'],
    }),
  )
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (error) => {
    errors.push(error.message)
  })
  // Asked for, though the probe answers no API: the request is the proof.
  // The funnel's counts the same way, and any Google tag. An API that gives no
  // answer at all is left alone for 30 s (src/db/api-reachability.ts), and
  // nothing would go out to be heard, so here it answers that it is not well.
  await context.route(kit.apiHosts, (route) =>
    route.fulfill({
      status: 503,
      headers: {
        'access-control-allow-origin': '*',
        'access-control-allow-headers': '*',
        'access-control-allow-methods': '*',
      },
      contentType: 'application/json',
      body: '{}',
    }),
  )
  const mints = []
  const events = []
  const google = []
  page.on('request', (request) => {
    const url = request.url()
    if (url.includes(MINT)) mints.push(url)
    if (url.includes(FUNNEL) && request.method() === 'POST') {
      try {
        events.push(JSON.parse(request.postData() ?? '{}').event)
      } catch {
        events.push('(unreadable)')
      }
    }
    if (GOOGLE.test(url)) google.push(url)
  })
  await page.addInitScript(kit.seed, args.theme)
  await page.addInitScript(watch)
  await page.addInitScript(listenToMerc)
  await page.addInitScript(fresh, {
    flag: FLAG,
    group,
    groupKey: OFFER_GROUP,
    shownKey: OFFER_SHOWN,
  })
  if (refuse) await page.addInitScript(refuseMic)
  if (silent) await page.addInitScript(silentMic)
  await page.goto(args.baseUrl, { waitUntil: 'domcontentloaded' })
  await page
    .locator('#root.loaded')
    .waitFor({ state: 'attached', timeout: kit.bootTimeoutMs })
  await page
    .locator('[data-testid="rooms-alley"]')
    .waitFor({ state: 'visible', timeout: kit.stepTimeoutMs })
  return { context, page, errors, mints, events, google }
}

/** What kit.shoot needs: the frame, the theme, and where shots go. */
const shotsFor = (args, frame) => ({
  frame,
  theme: args.theme,
  shots: args.shots,
})

const flagNow = (page) =>
  page.evaluate((key) => localStorage.getItem(key), FLAG)

/** Up, over the Sing room: what is on screen and what is held under it. */
async function expectUp(page, kit, how) {
  await page
    .locator(LAYER)
    .waitFor({ state: 'visible', timeout: kit.stepTimeoutMs })
    .catch(async () => {
      // Where it stopped: the address, the alley, the layer and the room.
      const seen = await page
        .evaluate(
          ([layer, flag]) => ({
            hash: window.location.hash,
            alley:
              typeof window.mpAlley === 'function' ? window.mpAlley() : null,
            layer: document.querySelector(layer) !== null,
            flag: localStorage.getItem(flag),
            room: document.querySelector('[data-testid="sing-room"]') !== null,
            morph: document.querySelector('.mp-alley-morph') !== null,
          }),
          [LAYER, FLAG],
        )
        .catch((error) => String(error))
      throw new Error(
        `${how}: the onboarding did not come up ${JSON.stringify(seen)}`,
      )
    })
  const flag = await flagNow(page)
  if (flag !== 'due') throw new Error(`${how}: the flag is ${flag}, not due`)
  const under = await page.evaluate(() => ({
    room: document.querySelector('[data-testid="sing-room"]') !== null,
    state:
      typeof window.mpSingRoom === 'function'
        ? window.mpSingRoom().state
        : null,
    rail:
      document
        .querySelector('[data-testid="shell-rail-layer"]')
        ?.classList.contains('is-in') ?? null,
    priming: document.querySelector('[data-testid="sing-priming"]') !== null,
  }))
  if (!under.room || under.state !== 'resting' || under.priming) {
    throw new Error(
      `${how}: the Sing room is not held ${JSON.stringify(under)}`,
    )
  }
  if (under.rail !== false) {
    throw new Error(`${how}: the rail did not step aside (${under.rail})`)
  }
  return under
}

/**
 * Every animation under `selector` that ends, played out: the reveal's card
 * rises in scaled down, and a box measured mid-way reads small. Merc's own
 * animations never end and are left be.
 */
async function settleAnimations(page, selector) {
  await page.evaluate(async (root) => {
    const element = document.querySelector(root)
    if (element === null) return
    const ending = element
      .getAnimations({ subtree: true })
      .filter((animation) =>
        Number.isFinite(
          animation.effect?.getComputedTiming().endTime ?? Infinity,
        ),
      )
    await Promise.all(
      ending.map((animation) => animation.finished.catch(() => undefined)),
    )
  }, selector)
}

/** The layer on `beat`, within a step. */
async function expectBeat(page, kit, beat, how) {
  await page
    .waitForFunction(
      ([layer, want]) =>
        document.querySelector(layer)?.getAttribute('data-beat') === want,
      [LAYER, beat],
      { timeout: kit.stepTimeoutMs },
    )
    .catch(() => {
      throw new Error(`${how}: the ${beat} did not come up`)
    })
}

/**
 * In the page: every visible part of the layer, its box, and what is wrong
 * with the layout: outside the screen, a control under 44 px, two parts on
 * top of one another, or a reveal or a last beat that has to scroll.
 */
const readLayout = () => {
  const box = (selector) => {
    const element = document.querySelector(selector)
    if (element === null) return null
    const r = element.getBoundingClientRect()
    if (r.width === 0 || r.height === 0) return null
    return {
      left: Math.round(r.left),
      top: Math.round(r.top),
      right: Math.round(r.right),
      bottom: Math.round(r.bottom),
      width: Math.round(r.width),
      height: Math.round(r.height),
    }
  }
  const id = (name) => box(`[data-testid="onboarding-${name}"]`)
  const parts = {
    steps: id('steps'),
    skip: id('skip'),
    title: id('title'),
    line: id('line'),
    merc: id('merc'),
    lane: id('lane'),
    ladder: id('ladder'),
    pinLow: id('pin-low'),
    pinHigh: id('pin-high'),
    card: id('card'),
    twin: id('twin-card'),
    mic: id('mic'),
    gotIt: id('got-it'),
    caption: id('mic-caption'),
    noteMeaning: id('note-meaning'),
    rangeMeaning: id('range-meaning'),
    findRange: id('find-range'),
    seeSaved: id('see-saved'),
    continue: id('continue') ?? box('[data-testid="twin-reveal-go"]'),
    share: id('share') ?? box('[data-testid="twin-reveal-share"]'),
    playAgain: box('[data-testid="twin-reveal-again"]'),
    retry: id('retry'),
    withoutMic: id('without-mic'),
    sungLane: id('sung-lane'),
    words: id('sung-words'),
    score: id('sung-score'),
    again: id('sung-again'),
    hearAgain: id('hear-again'),
    otherTune: id('other-tune'),
    tryThree: id('try-three'),
    doorWarmUp: id('door-warm-up'),
    doorEar: id('door-ear-lab'),
    doorSong: id('door-karaoke'),
    allRooms: id('all-rooms'),
  }
  const problems = []
  const w = window.innerWidth
  const h = window.innerHeight
  for (const [name, b] of Object.entries(parts)) {
    if (b === null) continue
    if (b.left < 0 || b.top < 0 || b.right > w || b.bottom > h) {
      problems.push(`${name} is off the screen ${JSON.stringify(b)}`)
    }
  }
  for (const name of [
    'skip',
    'mic',
    'findRange',
    'seeSaved',
    'continue',
    'share',
    'playAgain',
    'retry',
    'withoutMic',
    'again',
    'hearAgain',
    'otherTune',
    'tryThree',
    'doorWarmUp',
    'doorEar',
    'doorSong',
    'allRooms',
  ]) {
    const b = parts[name]
    if (b !== null && (b.width < 44 || b.height < 44)) {
      problems.push(`${name} is ${b.width}x${b.height}, under 44 px`)
    }
  }
  const apart = (a, b) =>
    a === null ||
    b === null ||
    a.right <= b.left ||
    b.right <= a.left ||
    a.bottom <= b.top ||
    b.bottom <= a.top
  for (const [a, b] of [
    ['steps', 'skip'],
    ['steps', 'title'],
    ['skip', 'title'],
    ['steps', 'line'],
    ['skip', 'line'],
    ['title', 'line'],
    ['title', 'merc'],
    ['line', 'lane'],
    ['lane', 'mic'],
    ['lane', 'gotIt'],
    ['lane', 'noteMeaning'],
    ['lane', 'findRange'],
    ['lane', 'seeSaved'],
    ['noteMeaning', 'seeSaved'],
    ['seeSaved', 'findRange'],
    ['mic', 'caption'],
    ['gotIt', 'caption'],
    ['caption', 'noteMeaning'],
    ['caption', 'rangeMeaning'],
    ['merc', 'mic'],
    ['line', 'ladder'],
    ['ladder', 'mic'],
    ['ladder', 'gotIt'],
    ['ladder', 'rangeMeaning'],
    ['steps', 'card'],
    ['skip', 'card'],
    ['card', 'twin'],
    ['card', 'line'],
    ['twin', 'line'],
    ['card', 'continue'],
    ['line', 'continue'],
    ['continue', 'findRange'],
    ['findRange', 'share'],
    ['continue', 'share'],
    ['continue', 'playAgain'],
    ['share', 'playAgain'],
    ['playAgain', 'findRange'],
    ['skip', 'continue'],
    ['steps', 'sungLane'],
    ['skip', 'sungLane'],
    ['line', 'sungLane'],
    ['merc', 'sungLane'],
    ['sungLane', 'words'],
    ['sungLane', 'mic'],
    ['words', 'score'],
    ['words', 'mic'],
    ['caption', 'hearAgain'],
    ['hearAgain', 'otherTune'],
    ['score', 'continue'],
    ['score', 'again'],
    ['score', 'tryThree'],
    ['continue', 'again'],
    ['continue', 'tryThree'],
    ['again', 'tryThree'],
    ['merc', 'line'],
    ['retry', 'withoutMic'],
    ['skip', 'withoutMic'],
    ['line', 'doorWarmUp'],
    ['doorWarmUp', 'doorEar'],
    ['doorEar', 'doorSong'],
    ['doorSong', 'allRooms'],
  ]) {
    if (!apart(parts[a], parts[b])) problems.push(`${a} overlaps ${b}`)
  }
  if (document.documentElement.scrollWidth > w) {
    problems.push(
      `the page scrolls sideways (${document.documentElement.scrollWidth} > ${w})`,
    )
  }
  for (const name of ['reveal', 'next']) {
    const body = document.querySelector(
      `[data-testid="onboarding-${name}-body"]`,
    )
    if (body !== null && body.scrollHeight > body.clientHeight + 1) {
      problems.push(
        `the ${name} scrolls (${body.scrollHeight} > ${body.clientHeight})`,
      )
    }
  }
  return { parts, problems }
}

async function expectLayout(page, how) {
  // A tapped control is drawn smaller until it lets go (src/shell/shell.css).
  await page
    .waitForFunction(
      () => document.querySelector('button:active') === null,
      undefined,
      { timeout: 2000 },
    )
    .catch(() => {
      throw new Error(`${how}: a button stays pressed`)
    })
  const layout = await page.evaluate(readLayout)
  if (layout.problems.length > 0) {
    throw new Error(`${how}: ${layout.problems.join('; ')}`)
  }
  return layout.parts
}

/**
 * Gone, the flag done, and the shell's band back: the rail over a resting
 * room, or the run's transport over a room that arrived live.
 */
async function expectGone(page, kit, how, band = 'rail') {
  await page
    .waitForFunction(
      (selector) => document.querySelector(selector) === null,
      LAYER,
      { timeout: kit.stepTimeoutMs },
    )
    .catch(() => {
      throw new Error(`${how}: the onboarding is still up`)
    })
  const flag = await flagNow(page)
  if (flag !== 'done') throw new Error(`${how}: the flag is ${flag}, not done`)
  await page
    .locator(`[data-testid="shell-${band}-layer"].is-in`)
    .waitFor({ state: 'attached', timeout: kit.stepTimeoutMs })
    .catch(() => {
      throw new Error(`${how}: the ${band} is not back`)
    })
}

/** The Sing room, live under the onboarding's last word. */
async function expectRoomLive(page, kit, how) {
  await page
    .waitForFunction(
      () =>
        typeof window.mpSingRoom === 'function' &&
        window.mpSingRoom().state === 'live',
      null,
      { timeout: kit.stepTimeoutMs },
    )
    .catch(async () => {
      const room = await page.evaluate(() => window.mpSingRoom?.())
      throw new Error(`${how}: the room is ${JSON.stringify(room)}`)
    })
}

/**
 * Not now's landing (owner, 20 Oct 2026): gone, the flag done, the rail
 * back over the Rooms home, the alley, with no Sing room under it and no
 * room held, nothing pushed, no offer up and no welcome again.
 */
async function expectAlley(page, kit, how) {
  await expectGone(page, kit, how)
  await page
    .locator('[data-testid="rooms-alley"]')
    .waitFor({ state: 'visible', timeout: kit.stepTimeoutMs })
    .catch(() => {
      throw new Error(`${how}: the alley is not up`)
    })
  await settleAnimations(page, '[data-testid="rooms-alley"]')
  const seen = await page.evaluate(
    ([offer, keep, guide, path]) => ({
      hash: window.location.hash,
      room: document.querySelector('[data-testid="sing-room"]') !== null,
      held: typeof window.mpAlley === 'function' ? window.mpAlley().held : null,
      guide: document.querySelector(guide) !== null,
      offer:
        document.querySelector(offer) !== null ||
        document.querySelector(keep) !== null,
      path: document.querySelector(path) !== null,
    }),
    [OFFER, KEEP, GUIDE, PATH],
  )
  const problems = []
  if (seen.hash !== '#/home') problems.push(`the address is ${seen.hash}`)
  if (seen.room) problems.push('a Sing room is up')
  if (seen.held !== false) problems.push(`the rooms are held (${seen.held})`)
  if (seen.guide) problems.push('Merc welcomes again')
  if (seen.offer) problems.push('an offer is up')
  if (seen.path) problems.push("the Warm-up's path is up")
  if (problems.length > 0) throw new Error(`${how}: ${problems.join('; ')}`)
  return 'gone, flag done, the alley (#/home) under the rail, no Sing room, nothing held or pushed'
}

/** How often each of the exit's counts went out. */
function exitCounts(events) {
  const times = (name) => events.filter((event) => event === name).length
  return {
    notNow: times('native_onboarding_not_now'),
    asked: times('native_onboarding_skip_asked_voiceprint'),
    kept: times('native_onboarding_skip_kept_voiceprint'),
    done: times('native_onboarding_done'),
    exit: times('cloud_view_onboarding_exit'),
    end: times('cloud_view_onboarding'),
  }
}

/** Merc's feet and body in his box (MercView MERC_FEET, tip-target MERC_BODY). */
const MERC_FEET = 0.81
const MERC_BODY = { x: 0.26, y: 0.3, w: 0.48 }
/** His figure, head to feet, as a share of the door behind him (alley-guide-place.ts). */
const FIGURE_OF_DOOR = 0.4

/**
 * Beat 1, on a new install's alley (S7b; owner, 20 Oct 2026): Merc on the
 * road in front of the middle door, the Karaoke door, his feet on the floor
 * line the picture has there, sized to the door, his body over no other
 * door; his line under him, over no door and inside the screen; his hello
 * said once he is drawn; and the open doors lit in turn, then none. Then a
 * tap on him picks the door behind him, and Back puts it back. Shot as he
 * lands (with --angle gl, once his hello shows) and as the first door
 * lights, while he points.
 */
async function expectWelcome(page, args, frame, kit) {
  await page
    .locator(GUIDE)
    .waitFor({ state: 'attached', timeout: kit.stepTimeoutMs })
    .catch(() => {
      throw new Error('beat 1: no Merc in the alley')
    })
  // Landed: his hello shows 1.2 s after he is first drawn, and the first
  // door lights 0.7 s after that. Without WebGL he is never drawn.
  const landed = await page
    .locator('[data-testid="alley-guide-line"][data-shown="on"]')
    .waitFor({ state: 'attached', timeout: 5000 })
    .then(
      () => true,
      () => false,
    )
  if (landed) {
    // The line's 280 ms rise, played out.
    await page.waitForTimeout(320)
    await kit.shoot(page, shotsFor(args, frame), 'onboarding-welcome-landed')
  }
  await page
    .waitForFunction(() => (window.__mpLit ?? []).includes('ear'), null, {
      timeout: kit.stepTimeoutMs,
    })
    .catch(() => {
      throw new Error('beat 1: no door lit')
    })
  await kit.shoot(page, shotsFor(args, frame), 'onboarding-welcome')
  await page
    .waitForFunction(
      (want) => (window.__mpLit ?? []).length >= want,
      LIT_IN_TURN.length,
      { timeout: kit.stepTimeoutMs },
    )
    .catch(async () => {
      const lit = await page.evaluate(() => window.__mpLit)
      throw new Error(`beat 1: the doors lit ${JSON.stringify(lit)}`)
    })
  const seen = await page.evaluate(() => {
    const box = (element) => {
      if (element === null) return null
      const r = element.getBoundingClientRect()
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom }
    }
    const line = document.querySelector('[data-testid="alley-guide-line"]')
    const merc = document.querySelector('.mp-alley-guide__merc')
    return {
      merc: box(merc),
      floor: (merc?.getAttribute('data-floor') ?? '').split(',').map(Number),
      line: box(line),
      shown: line?.getAttribute('data-shown') ?? null,
      said:
        document.querySelector('[data-testid="alley-guide-said"]')
          ?.textContent ?? null,
      state:
        document
          .querySelector('[data-testid="alley-merc"]')
          ?.getAttribute('data-merc-state') ?? null,
      // Each door's own quad, from its rim's points, clockwise from the top
      // left: its box also holds the light it spills on the cobbles.
      doors: [...document.querySelectorAll('.mp-alley__door')].map((door) => {
        const at = door.getBoundingClientRect()
        const points = (
          door.querySelector('.mp-alley__rim-line')?.getAttribute('points') ??
          ''
        )
          .trim()
          .split(/\s+/u)
          .map((pair) => pair.split(',').map(Number))
          .map(([x, y]) => [at.left + x, at.top + y])
        return { key: door.getAttribute('data-door'), points }
      }),
      lit: window.__mpLit,
      w: window.innerWidth,
      h: window.innerHeight,
    }
  })
  const problems = []
  const r1 = (n) => Math.round(n * 10) / 10
  const boxOf = (points) => ({
    left: Math.min(...points.map(([x]) => x)),
    top: Math.min(...points.map(([, y]) => y)),
    right: Math.max(...points.map(([x]) => x)),
    bottom: Math.max(...points.map(([, y]) => y)),
  })
  const overlaps = (a, b) =>
    a.left < b.right - 1 &&
    b.left < a.right - 1 &&
    a.top < b.bottom - 1 &&
    b.top < a.bottom - 1
  const middle = seen.doors.find((door) => door.key === 'karaoke')
  if (seen.merc === null || middle === undefined || middle.points.length < 4) {
    throw new Error(
      `beat 1: ${seen.merc === null ? 'Merc has no box' : 'no Karaoke door'}`,
    )
  }
  const side = seen.merc.right - seen.merc.left
  const feet = {
    x: (seen.merc.left + seen.merc.right) / 2,
    y: seen.merc.top + MERC_FEET * side,
  }
  const body = {
    left: seen.merc.left + MERC_BODY.x * side,
    right: seen.merc.left + (MERC_BODY.x + MERC_BODY.w) * side,
    top: seen.merc.top + MERC_BODY.y * side,
    bottom: feet.y,
  }
  // His feet on the floor line, to a pixel.
  const [floorX, floorY] = seen.floor
  const off = Math.max(Math.abs(feet.x - floorX), Math.abs(feet.y - floorY))
  if (!(off <= 1.5)) {
    problems.push(
      `his feet stand at ${r1(feet.x)},${r1(feet.y)}, the floor line at ${seen.floor.join(',')}`,
    )
  }
  // In front of the middle door: under the middle of its sill, just below.
  const [a, b, c, d] = middle.points
  const sill = { x: (c[0] + d[0]) / 2, y: (c[1] + d[1]) / 2 }
  const tall = (d[1] - a[1] + (c[1] - b[1])) / 2
  const below = floorY - sill.y
  if (Math.abs(floorX - sill.x) > 2 || below < 0 || below > 0.25 * tall) {
    problems.push(
      `the floor line ${r1(below)} px under the Karaoke sill, ${r1(floorX - sill.x)} px across`,
    )
  }
  const figure = ((MERC_FEET - MERC_BODY.y) * side) / tall
  if (Math.abs(figure - FIGURE_OF_DOOR) > 0.02) {
    problems.push(`his figure is ${r1(figure * 100)}% of the door's height`)
  }
  const inside = (box) =>
    box.left >= 0 && box.top >= 0 && box.right <= seen.w && box.bottom <= seen.h
  if (!inside(body)) problems.push(`his body is off the screen`)
  const covered = seen.doors
    .filter(
      (door) => door.points.length >= 3 && overlaps(body, boxOf(door.points)),
    )
    .map((door) => door.key)
  if (JSON.stringify(covered) !== JSON.stringify(['karaoke'])) {
    problems.push(`his body covers ${JSON.stringify(covered)}`)
  }
  if (seen.line !== null) {
    if (!inside(seen.line)) {
      problems.push(`his line is off the screen ${JSON.stringify(seen.line)}`)
    }
    if (seen.line.top < feet.y) problems.push('his line is not under him')
    const over = seen.doors
      .filter(
        (door) =>
          door.points.length >= 3 && overlaps(seen.line, boxOf(door.points)),
      )
      .map((door) => door.key)
    if (over.length > 0) problems.push(`his line covers ${over.join(', ')}`)
  }
  // By now his hello has given way to where to start.
  const drawn = seen.said === START_HERE || seen.said === HELLO
  if (drawn && seen.shown !== 'on') problems.push('his line is not shown')
  if (JSON.stringify(seen.lit) !== JSON.stringify(LIT_IN_TURN)) {
    problems.push(`the doors lit ${JSON.stringify(seen.lit)}`)
  }
  if (problems.length > 0) throw new Error(`beat 1: ${problems.join('; ')}`)
  // A tap on him is a tap on the door behind him; Back puts it back.
  await page.touchscreen.tap(
    (body.left + body.right) / 2,
    (body.top + body.bottom) / 2,
  )
  const picked = await page
    .waitForFunction(() => window.mpAlley?.().door === 'karaoke', null, {
      timeout: kit.stepTimeoutMs,
    })
    .then(
      () => true,
      () => false,
    )
  const now = await page.evaluate(() => window.mpAlley?.())
  if (!picked) {
    throw new Error(`beat 1: a tap on Merc picked ${JSON.stringify(now)}`)
  }
  const back = await page.evaluate(() => window.mpShellBack())
  await page
    .waitForFunction(() => window.mpAlley?.().phase === 'rest', null, {
      timeout: kit.stepTimeoutMs,
    })
    .catch(async () => {
      const after = await page.evaluate(() => window.mpAlley?.())
      throw new Error(
        `beat 1: Back after the tap answered '${back}', the alley ${JSON.stringify(after)}`,
      )
    })
  const covers = seen.doors
    .filter((door) => door.points.length >= 3)
    .map((door) => {
      const box = boxOf(door.points)
      return `${door.key} ${overlaps(body, box) ? 'behind him' : 'clear'}`
    })
    .join(', ')
  return `Merc ${Math.round(side)} px, his feet ${r1(off)} px from the floor line ${r1(below)} px under the Karaoke sill, his figure ${r1(figure * 100)}% of the door (${covers})${seen.line === null ? ', no room for his line' : ', his line under him, clear of every door'}; ${drawn ? `"${HELLO}", then "${START_HERE}", said once he was drawn` : 'never drawn (no WebGL here), no hello'}; the doors lit ${seen.lit.filter(Boolean).join(', ')}, the Sing door kept lit; Merc ${seen.state}; a tap on him picked the Karaoke door behind him, and Back put it back`
}

/** How the last beat gave way to this one: 'view', 'fade' or 'cut'. */
async function expectSwap(page, kit, want, how) {
  await page
    .waitForFunction(
      ([layer, w]) => document.querySelector(layer)?.dataset.swap === w,
      [LAYER, want],
      { timeout: kit.stepTimeoutMs },
    )
    .catch(async () => {
      const now = await page.evaluate(
        (layer) => document.querySelector(layer)?.dataset.swap,
        LAYER,
      )
      throw new Error(`${how}: the beats gave way by ${now}, not ${want}`)
    })
}

/**
 * The last beat's Warm up door: the onboarding gone, its flag done, the
 * Warm-up's path in its place, drawn in, and Merc hopped from the floor
 * beside its first stop; the Sing room still held under the path, its mic
 * shut. Shot once he has landed. Then Back: the path goes, and the Sing room
 * comes up.
 */
async function expectLanding(page, args, frame, kit, how) {
  await page
    .locator(PATH)
    .waitFor({ state: 'visible', timeout: kit.stepTimeoutMs })
    .catch(() => {
      throw new Error(`${how}: no Warm-up path`)
    })
  const from = await page.evaluate(() => window.__mpMercFrom ?? null)
  await page
    .waitForFunction((layer) => document.querySelector(layer) === null, LAYER, {
      timeout: kit.stepTimeoutMs,
    })
    .catch(() => {
      throw new Error(`${how}: the onboarding is still up over the path`)
    })
  const flag = await flagNow(page)
  if (flag !== 'done') throw new Error(`${how}: the flag is ${flag}, not done`)
  await page
    .waitForFunction(
      (was) => {
        const track = document.querySelector(
          '[data-testid="warm-up-merc-track"]',
        )
        return (
          track !== null &&
          track.style.transform !== was &&
          track.style.transition === 'none'
        )
      },
      from,
      { timeout: kit.stepTimeoutMs },
    )
    .catch(() => {
      throw new Error(`${how}: Merc did not hop from the floor`)
    })
  const seen = await page.evaluate(() => {
    const box = (selector) => {
      const r = document.querySelector(selector)?.getBoundingClientRect()
      return r === undefined
        ? null
        : { left: r.left, top: r.top, right: r.right, bottom: r.bottom }
    }
    // A stop is a point, its orb drawn about it (PathColumn): its box is
    // where its centre is.
    const stop = box('[data-testid="warm-up-stop-0"]')
    return {
      merc: box('[data-testid="warm-up-merc"]'),
      stop: stop === null ? null : { x: stop.left, y: stop.top },
      drawIn: window.__mpDrawIn ?? 0,
      room:
        typeof window.mpSingRoom === 'function'
          ? window.mpSingRoom().state
          : null,
      w: window.innerWidth,
      h: window.innerHeight,
    }
  })
  const problems = []
  if (seen.drawIn === 0) problems.push('the path did not draw in')
  if (seen.merc === null || seen.stop === null) {
    problems.push('no Merc or no first stop')
  } else {
    // Beside a stop, his canvas's centre is RIM_W + MERC_BESIDE_GAP +
    // MERC_HALF_BODY (0.3155 W) from the stop's, about half his canvas
    // (MERC_CANVAS_W, 0.64 W), at the stop's height (path-layout.ts).
    const width = seen.merc.right - seen.merc.left
    const centre = (seen.merc.left + seen.merc.right) / 2
    const across = Math.abs(centre - seen.stop.x) / width
    const level = seen.stop.y > seen.merc.top && seen.stop.y < seen.merc.bottom
    if (across < 0.35 || across > 0.65 || !level) {
      problems.push(
        `Merc is not beside the first stop ${JSON.stringify(seen.merc)} ${JSON.stringify(seen.stop)}`,
      )
    }
    // His body, not his canvas, which is wider than he is: MERC_HALF_BODY
    // of MERC_CANVAS_W each side of its centre.
    const half = (0.145 / 0.64) * width
    if (
      centre - half < 0 ||
      centre + half > seen.w ||
      seen.merc.bottom > seen.h
    ) {
      problems.push(`Merc is off the screen ${JSON.stringify(seen.merc)}`)
    }
  }
  if (seen.room === 'live') problems.push('the Sing room is live under it')
  if (problems.length > 0) throw new Error(`${how}: ${problems.join('; ')}`)
  await kit.shoot(page, shotsFor(args, frame), 'onboarding-landing')
  const back = await page.evaluate(() => window.mpShellBack())
  if (back !== 'pushed') throw new Error(`${how}: Back answered '${back}'`)
  await page
    .locator(PATH)
    .waitFor({ state: 'detached', timeout: kit.stepTimeoutMs })
    .catch(() => {
      throw new Error(`${how}: Back left the path up`)
    })
  return `the Warm-up's path, drawn in, Merc hopped beside its first stop, the Sing room held under it (${seen.room}); Back: the path gone`
}

/** The funnel's names as they went out, in order, against `want`. */
function expectCounts(events, google, want, how) {
  const sent = events.filter(
    (event) =>
      event.startsWith('native_onboarding_') || event.startsWith('cloud_'),
  )
  let at = 0
  for (const event of sent) if (event === want[at]) at += 1
  const problems = []
  if (at < want.length) {
    problems.push(`missing ${want[at]} in ${JSON.stringify(sent)}`)
  }
  if (google.length > 0) problems.push(`a Google tag loaded: ${google[0]}`)
  if (problems.length > 0) throw new Error(`${how}: ${problems.join('; ')}`)
  return `${sent.length} counts sent, in order, no Google tag`
}

/** The Sing door: the onboarding over the held room, hello, the example. */
async function openAtSingDoor(page, frame, kit) {
  await kit.tapDoor(page, 'sing')
  await kit.waitPhase(page, 'alive', 'sing', 'onboarding: the Sing door')
  await page.locator('[data-testid="alley-enter"]').tap()
  await expectUp(page, kit, 'the Sing door')
  const first = await page.locator(LINE).textContent()
  if (first !== "Hi, I'm Merc." && first !== 'Sing me one note, any note.') {
    throw new Error(`hello: Merc says "${first}"`)
  }
  await page
    .locator('[data-testid="onboarding-example"]')
    .waitFor({ state: 'visible', timeout: kit.stepTimeoutMs })
  await page.waitForFunction(
    (selector) =>
      document.querySelector(selector)?.textContent ===
      'Sing me one note, any note.',
    LINE,
    { timeout: kit.stepTimeoutMs },
  )
  const hello = await expectLayout(page, 'hello')
  const right = frame.width - hello.skip.right
  if (right > 24 || hello.skip.top > 80) {
    throw new Error(
      `hello: Skip is not top right ${JSON.stringify(hello.skip)}`,
    )
  }
  await expectStep(page, 1, 'hello')
  const granted = await page.evaluate(() =>
    localStorage.getItem('pitchperfect_sing_mic_granted'),
  )
  if (granted === 'true') throw new Error('hello: a mic grant before the tap')
  // The screen before the system's mic alert has no way past it.
  if (await skipInReach(page)) {
    throw new Error('hello: Skip in reach before the mic')
  }
}

/** Merc has begun to say `line` aloud, within a step. */
async function expectAloud(page, kit, line, how) {
  await page
    .waitForFunction(
      (want) =>
        window.__mpSpoken.some(
          (take) => take.line === want && performance.now() >= take.from,
        ),
      line,
      { timeout: kit.stepTimeoutMs },
    )
    .catch(async () => {
      const said = await page.evaluate(() =>
        window.__mpSpoken.map((take) => take.line),
      )
      throw new Error(
        `${how}: Merc never says ${line} aloud, only [${said.join(', ')}]`,
      )
    })
}

/** All Merc has said aloud, in order, none of it over the singer's turn. */
async function spokenSoFar(page, how) {
  const { said, over } = await page.evaluate(() => ({
    said: window.__mpSpoken.map((take) => take.line),
    over: window.__mpSpokeOver,
  }))
  if (over.length > 0) {
    throw new Error(`${how}: Merc talks over the singer: ${over.join(', ')}`)
  }
  return said
}

/**
 * What he says in a run with nothing skipped: what he asks and explains once,
 * though the range came up a second time, and one word on how the melody went.
 * No hello: he has said it in the alley, in his bubble (alley-greeting.ts).
 */
function expectAllAloud(said) {
  const told = [
    'ask',
    'slide-down',
    'slide-up',
    'voiceprint',
    'line-ask',
    'line-go',
  ]
  const verdict = said[told.length]
  const want = [...told, verdict, 'next']
  if (verdict === 'next' || said.join() !== want.join()) {
    throw new Error(`the whole run: Merc says [${said.join(', ')}] aloud`)
  }
  return said.join(', ')
}

/**
 * Skip, tapped by somebody who has seen the step it is on: in the moment after
 * a step comes up a tap is passed over, as meant for the step before
 * (src/onboarding/moment.ts SKIP_SETTLE_MS).
 */
async function tapSkip(page) {
  await page.waitForTimeout(650)
  await page.locator(SKIP).tap()
}

/** Whether Skip can be seen and tapped. */
const skipInReach = (page) =>
  page.evaluate((selector) => {
    const button = document.querySelector(selector)
    return (
      button !== null &&
      button.textContent?.trim() === 'Skip' &&
      getComputedStyle(button).visibility !== 'hidden' &&
      button.closest('[inert]') === null
    )
  }, SKIP)

/** The bars at the top left lit up to `step`, of four. */
async function expectStep(page, step, how) {
  const seen = await page.evaluate((selector) => {
    const bars = document.querySelector(selector)
    return bars === null
      ? null
      : {
          step: bars.getAttribute('data-step'),
          said: bars.getAttribute('aria-label'),
          bars: bars.childElementCount,
        }
  }, STEPS)
  if (
    seen === null ||
    seen.step !== String(step) ||
    seen.said !== `Step ${step} of 4` ||
    seen.bars !== 4
  ) {
    throw new Error(
      `${how}: the steps read ${JSON.stringify(seen)}, not ${step}`,
    )
  }
}

/**
 * "Skip your voiceprint?", up over the layer with the focus on Keep going,
 * then answered with `answer` (ASK_KEEP or ASK_SKIP).
 */
async function answerAsk(page, kit, how, answer) {
  await page
    .locator(ASK)
    .waitFor({ state: 'visible', timeout: kit.stepTimeoutMs })
    .catch(() => {
      throw new Error(`${how}: no question`)
    })
  const seen = await page.evaluate(() => ({
    title: document.querySelector('[data-testid="confirm-overlay"] h4')
      ?.textContent,
    focus: document.activeElement?.getAttribute('data-testid') ?? null,
  }))
  if (seen.title !== ASK_TITLE || seen.focus !== 'confirm-cancel') {
    throw new Error(`${how}: the question is ${JSON.stringify(seen)}`)
  }
  await page.locator(answer).tap()
  await page
    .locator(ASK)
    .waitFor({ state: 'hidden', timeout: kit.stepTimeoutMs })
    .catch(() => {
      throw new Error(`${how}: the question stayed up`)
    })
}

/**
 * The mic open and hearing: it says so, and that it stops by itself, so
 * nobody waits for a tap to finish.
 */
async function expectListening(page, kit, how) {
  await page
    .waitForFunction(
      ([mic, caption, stops]) =>
        document.querySelector(mic)?.getAttribute('data-state') === 'sing' &&
        document.querySelector(caption)?.textContent === 'Listening' &&
        document.querySelector(stops)?.textContent ===
          'It stops by itself. No need to tap.',
      [MIC, MIC_CAPTION, STOPS_ITSELF],
      { timeout: kit.stepTimeoutMs },
    )
    .catch(async () => {
      const seen = await page.evaluate(
        ([mic, caption]) => ({
          mic: document.querySelector(mic)?.getAttribute('data-state') ?? null,
          caption: document.querySelector(caption)?.textContent ?? null,
        }),
        [MIC, MIC_CAPTION],
      )
      throw new Error(
        `${how}: the mic is not listening ${JSON.stringify(seen)}`,
      )
    })
}

/**
 * One note, named: on one tap, the mic listening from the moment it opens.
 * A second tap would mean the note that is on the screen was missed, which
 * is what the first run was measured doing in December 2026. Then its name
 * and what a name means, and nothing to tap but Skip: the range comes by
 * itself. On a phone that already keeps a range there is something to
 * choose, so it stays: See my voice, and Find my range again.
 */
async function nameOneNote(page, kit, { saved = false } = {}) {
  await page.locator(MIC).tap()
  await expectListening(page, kit, 'listen')
  const opened = Date.now()
  await expectLayout(page, 'listen')
  await page
    .locator(NOTE)
    .waitFor({ state: 'visible', timeout: NOTE_TIMEOUT_MS })
    .catch(async () => {
      const line = await page.locator(LINE).textContent()
      const take = await page.evaluate(() => window.mpOnboarding?.())
      throw new Error(
        `listen: no note named in ${NOTE_TIMEOUT_MS / 1000} s (Merc: "${line}", the take: ${JSON.stringify(take)})`,
      )
    })
  const took = (Date.now() - opened) / 1000
  const note = (await page.locator(NOTE).textContent())?.trim() ?? ''
  if (!TONE_NOTES.includes(note)) {
    throw new Error(`heard: "${note}" is not a note the voice sang`)
  }
  const said = await page.locator(LINE).textContent()
  const article = note.startsWith('A') || note.startsWith('E') ? 'an' : 'a'
  if (said !== `That's ${article} ${note}.`) {
    throw new Error(`heard: Merc says "${said}"`)
  }
  const heard = await expectLayout(page, 'heard')
  const ways = saved
    ? heard.seeSaved !== null && heard.findRange !== null
    : heard.seeSaved === null && heard.findRange === null
  if (!ways || heard.mic !== null || heard.noteMeaning === null) {
    throw new Error(`heard: ${JSON.stringify(heard)}`)
  }
  if (saved) {
    const again = (await page.locator(FIND_RANGE).textContent())?.trim()
    if (again !== 'Find my range again') {
      throw new Error(`heard: the range button reads "${again}"`)
    }
  } else if (heard.gotIt === null) {
    throw new Error('heard: no check in the place of the mic')
  }
  if (!(await skipInReach(page))) throw new Error('heard: Skip out of reach')
  const grant = await page.evaluate(() =>
    localStorage.getItem('pitchperfect_sing_mic_granted'),
  )
  if (grant !== 'true') throw new Error(`heard: the grant is ${grant}`)
  return { note, said, took: `${took.toFixed(1)} s` }
}

/**
 * The range, come by itself once the note has had its moment, or at once on
 * Skip: what it is for in its title, and the note just sung on its rung.
 */
async function expectRangeNext(page, kit, note, how) {
  await expectBeat(page, kit, 'range', how)
  await expectSwap(page, kit, 'view', how)
  await expectStep(page, 2, how)
  const seen = await page.evaluate(() =>
    ['onboarding-title', 'onboarding-pin-sung'].map(
      (id) =>
        document.querySelector(`[data-testid="${id}"]`)?.textContent?.trim() ??
        null,
    ),
  )
  if (
    seen[0] !== 'Find your range and get your voiceprint' ||
    seen[1] !== note
  ) {
    throw new Error(`${how}: the range reads ${JSON.stringify(seen)}`)
  }
}

/**
 * The range: Merc shows a slide, then the mic listens to the singer's, both
 * ways, and it is measured. The pins are two of the tone file's notes, Merc
 * says them, and the range is kept as a voiceprint.
 */
async function measureRange(page, kit, how) {
  await expectListening(page, kit, how)
  // Merc may still be on his way from where the last beat stood him (his
  // move, beat-swap.ts MOVE_MS): the layout is read once he has arrived,
  // and what he crossed on the way is said, not failed.
  const moving = (await page.evaluate(readLayout)).problems
  await settleAnimations(page, LAYER)
  await expectLayout(page, `${how}, sliding`)
  await page
    .locator(RANGE_MEANING)
    .waitFor({ state: 'visible', timeout: RANGE_TIMEOUT_MS })
    .catch(async () => {
      const line = await page.locator(LINE).textContent()
      const slides = await page.evaluate(() => window.mpOnboardingRange?.())
      throw new Error(
        `${how}: no range in ${RANGE_TIMEOUT_MS / 1000} s (Merc: "${line}", the slides: ${JSON.stringify(slides)})`,
      )
    })
  const low = (await page.locator(PIN_LOW).textContent())?.trim() ?? ''
  const high = (await page.locator(PIN_HIGH).textContent())?.trim() ?? ''
  if (
    !TONE_NOTES.includes(low) ||
    !TONE_NOTES.includes(high) ||
    TONE_NOTES.indexOf(low) >= TONE_NOTES.indexOf(high)
  ) {
    throw new Error(`${how}: the pins read ${low} and ${high}`)
  }
  const said = await page.locator(LINE).textContent()
  if (said !== `${low} to ${high}. That's your range today.`) {
    throw new Error(`${how}: Merc says "${said}"`)
  }
  const measured = await expectLayout(page, `${how}, measured`)
  if (measured.mic !== null || measured.gotIt === null) {
    throw new Error(`${how}: the mic is still there, measured`)
  }
  const kept = await page.evaluate((key) => {
    try {
      const records = JSON.parse(localStorage.getItem(key) ?? '[]')
      return records.filter((record) => record.source === 'onboarding').length
    } catch {
      return -1
    }
  }, VOICEPRINTS)
  if (kept < 1) throw new Error(`${how}: no voiceprint was kept (${kept})`)
  return { low, high, crossed: moving.length > 0 ? moving.join('; ') : null }
}

/**
 * The reveal, which comes by itself once the range has had its moment, or on
 * `see`, the first note's own See my voice, for a range kept: it says the
 * range, the twin is found, and the three ways on are Keep, the range again
 * and Share. It is the card that turns, waited for until it rests; the two
 * cards for a range with no twin, and in a webview that cannot draw the other.
 */
async function reveal(page, kit, range, see = null) {
  if (see !== null) await page.locator(see).tap()
  await expectBeat(page, kit, 'reveal', 'the card')
  await page
    .waitForFunction(
      ([turned, cards]) =>
        document.querySelector(turned) !== null ||
        document.querySelector(cards) !== null,
      [TURNED, CARD_RANGE],
      // It turns for eight seconds.
      { timeout: kit.stepTimeoutMs + 8000 },
    )
    .catch(() => {
      throw new Error('reveal: no card came to rest')
    })
  await settleAnimations(page, LAYER)
  const turned = (await page.locator(TURNED).count()) > 0
  const words = turned
    ? page.locator(`${TURNING} h1 + p`)
    : page.locator(CARD_RANGE)
  const card = (await words.textContent())?.trim() ?? ''
  // The range in words, as Merc says it, and how wide: "E2 to G4 \u00b7
  // about two octaves".
  if (!card.startsWith(`${range.low} to ${range.high} \u00b7 `)) {
    throw new Error(`reveal: the card says "${card}"`)
  }
  const ways = await page.evaluate(
    (selectors) =>
      selectors.map(
        (selector) =>
          document.querySelector(selector)?.textContent?.trim() ?? null,
      ),
    [CONTINUE, FIND_RANGE],
  )
  if (ways.join('|') !== 'Keep my voiceprint|Find my range again') {
    throw new Error(`reveal: the ways on read ${JSON.stringify(ways)}`)
  }
  if (turned) {
    await expectLayout(page, 'reveal')
    const shared = await page.locator(`${TURNING} h1`).textContent()
    return `"${card}", "${shared?.trim() ?? ''}"`
  }
  // The twin comes in as its own card as the print finishes: no button.
  if ((await page.locator(TWIN).count()) === 0) {
    await expectLayout(page, 'reveal')
    return `"${card}", no twin for it`
  }
  await page
    .locator('[data-testid="onboarding-twin-card"][data-shown="on"]')
    .waitFor({ state: 'visible', timeout: kit.stepTimeoutMs })
    .catch(() => {
      throw new Error('reveal: the twin never came in')
    })
  await settleAnimations(page, LAYER)
  await expectLayout(page, 'reveal')
  const twin = (await page.locator(TWIN).textContent())?.trim() ?? ''
  return `"${card}", twin ${twin}`
}

/**
 * Keep's sheet, risen, its card in: every animation in it that ends,
 * played out, so a box measured is the one that stays.
 */
async function settleKeep(page) {
  await page.evaluate(async (keep) => {
    const sheet = document
      .querySelector(keep)
      ?.closest('[data-testid="sheet-panel"]')?.parentElement
    if (!sheet) return
    const ending = sheet
      .getAnimations({ subtree: true })
      .filter((animation) =>
        Number.isFinite(
          animation.effect?.getComputedTiming().endTime ?? Infinity,
        ),
      )
    await Promise.all(
      ending.map((animation) => animation.finished.catch(() => undefined)),
    )
  }, KEEP)
}

/**
 * Keep, as the onboarding opens it. Its shape is the shell's own, measured
 * the one way (probe-bundle.mjs); here, what this part decides: the
 * variant and its title, the card's range, the card flown in only straight
 * after a reveal, the free song with its one sentence on the confirmed
 * email, "Find your range first" (about 20 seconds) only with no range, and
 * Keep on top. Over the layer (`over`), the layer stays on its keep beat,
 * its own Skip hidden and out of reach, the room still held, the flag still
 * due. Where Merc stands against the sheet is said, for the eye.
 */
async function expectKeep(
  page,
  kit,
  how,
  { variant, arrival, range = null, over = true },
) {
  await page
    .locator(KEEP)
    .waitFor({ state: 'visible', timeout: kit.stepTimeoutMs })
    .catch(() => {
      throw new Error(`${how}: Keep did not come`)
    })
  if (over) await expectBeat(page, kit, 'keep', how)
  await settleKeep(page)
  const shape = await kit.keepShape(page)
  if (!kit.keepShapeHolds(shape)) {
    throw new Error(`${how}: Keep is out of shape ${JSON.stringify(shape)}`)
  }
  const seen = await page.evaluate(
    ([keep, layer, skipSelector]) => {
      const root = document.querySelector(keep)
      const panel = root?.closest('[data-testid="sheet-panel"]') ?? null
      const card = root?.querySelector('[data-testid="keep-voiceprint"]')
      const box = panel?.getBoundingClientRect()
      const hit = box
        ? document.elementFromPoint(
            box.left + box.width / 2,
            box.top + Math.min(box.height / 2, 120),
          )
        : null
      const skip = document.querySelector(skipSelector)
      // Null when he stepped out: a phone too short for him and the sheet.
      const mercBox = document
        .querySelector('[data-testid="onboarding-merc"]')
        ?.getBoundingClientRect()
      const merc = mercBox && mercBox.height > 0 ? mercBox : null
      return {
        variant: root?.getAttribute('data-variant') ?? null,
        arrival: root?.getAttribute('data-arrival') ?? null,
        flown: card ? getComputedStyle(card).animationName : null,
        range:
          card?.querySelector('.mp-keep__print-range')?.textContent?.trim() ??
          null,
        song:
          root
            ?.querySelector('[data-testid="keep-free-song"]')
            ?.textContent?.trim() ?? null,
        find:
          root
            ?.querySelector('[data-testid="keep-find-range"]')
            ?.textContent?.trim() ?? null,
        onTop: panel !== null && hit !== null && panel.contains(hit),
        beat: document.querySelector(layer)?.getAttribute('data-beat') ?? null,
        layerSkip:
          skip === null
            ? null
            : {
                hidden: getComputedStyle(skip).visibility === 'hidden',
                inert: skip.closest('[inert]') !== null,
              },
        room:
          typeof window.mpSingRoom === 'function'
            ? window.mpSingRoom().state
            : null,
        sheetTop: box ? Math.round(box.top) : null,
        merc: merc
          ? { top: Math.round(merc.top), bottom: Math.round(merc.bottom) }
          : null,
      }
    },
    [KEEP, LAYER, SKIP],
  )
  const wrong = []
  const title =
    variant === 'voiceprint' ? 'Keep your voiceprint' : 'Save your progress'
  if (seen.variant !== variant) wrong.push(`the ${seen.variant} variant`)
  if (shape.title !== title) wrong.push(`titled "${shape.title}"`)
  if (seen.arrival !== arrival) wrong.push(`arrived ${seen.arrival}`)
  if (variant === 'voiceprint') {
    const flown = arrival === 'reveal' ? 'mp-keep-card-in' : 'none'
    if (seen.flown !== flown) wrong.push(`the card's motion is ${seen.flown}`)
    if (range !== null && seen.range !== `${range.low}-${range.high}`) {
      wrong.push(`the card says ${seen.range}`)
    }
    if (seen.find !== null) wrong.push('"Find your range first" with a range')
  } else if (seen.find !== FIND_RANGE_FIRST) {
    wrong.push(`the range row reads "${seen.find}"`)
  }
  if (seen.song !== '1 free karaoke song every month') {
    wrong.push(`the free song reads "${seen.song}"`)
  }
  if (!seen.onTop) wrong.push('something covers Keep')
  if (over) {
    if (seen.beat !== 'keep') wrong.push(`the layer is on ${seen.beat}`)
    // He steps out while Keep is up, on every phone: over the sheet he
    // showed through its backdrop as a large blurred smudge.
    if (seen.merc !== null) wrong.push('Merc stands under Keep')
    if (seen.layerSkip?.hidden !== true || seen.layerSkip?.inert !== true) {
      wrong.push(`the layer's Skip is ${JSON.stringify(seen.layerSkip)}`)
    }
    if (seen.room !== 'resting') wrong.push(`the room is ${seen.room}`)
  }
  if (wrong.length > 0) throw new Error(`${how}: Keep ${wrong.join('; ')}`)
  const merc = over ? ', Merc stepped out while it is up' : ''
  const card =
    seen.range === null
      ? 'no card'
      : `the card ${seen.range}${arrival === 'reveal' ? ' flown in' : ''}`
  return `${kit.keepShapeLine(shape)}; ${card}; the free song with its email line${over ? '; over the layer, its Skip hidden, the room held' : ''}${merc}`
}

/** Merc's words in his bubble are `text`, within a step. */
async function expectSaid(page, kit, text, how) {
  await page
    .waitForFunction(
      ([selector, want]) =>
        document.querySelector(selector)?.textContent === want,
      [LINE, text],
      { timeout: kit.stepTimeoutMs },
    )
    .catch(async () => {
      const said = await page.locator(LINE).textContent()
      throw new Error(`${how}: Merc says "${said}", not "${text}"`)
    })
}

/** What the line says about itself, as the probe reads it. */
const lineNow = (page) => page.evaluate(() => window.mpOnboardingLine?.())

/** The line in `phase`, within `timeout`. */
async function expectLinePhase(page, phase, how, timeout) {
  await page
    .waitForFunction(
      (want) => window.mpOnboardingLine?.().phase === want,
      phase,
      { timeout },
    )
    .catch(async () => {
      throw new Error(
        `${how}: the line is ${JSON.stringify(await lineNow(page))}, not in ${phase}`,
      )
    })
}

/**
 * Beat 8, the sung line, as it comes: Merc, the lane, the words and the mic,
 * all in the screen and apart, and Merc singing it by himself with the mic
 * shut.
 */
async function expectLine(page, kit, how) {
  await expectBeat(page, kit, 'line', how)
  await expectSaid(page, kit, 'Listen first, then sing it back.', how)
  await settleAnimations(page, SUNG)
  await expectStep(page, 4, how)
  const parts = await expectLayout(page, how)
  if (parts.sungLane === null || parts.words === null || parts.mic === null) {
    throw new Error(
      `${how}: the line is not all there ${JSON.stringify(parts)}`,
    )
  }
  const words = (
    await page.locator('[data-testid="onboarding-sung-words"]').textContent()
  )?.trim()
  if (words !== 'Open the window, let the morning in') {
    throw new Error(`${how}: the words read "${words}"`)
  }
  await expectLinePhase(page, 'listen', `${how}, Merc first`, LINE_TIMEOUT_MS)
  const caption = await page.locator(MIC_CAPTION).textContent()
  if (caption !== "Merc's turn") {
    throw new Error(`${how}: under the mic, Merc singing: "${caption}"`)
  }
}

/**
 * Merc has sung it: it is the singer's to start, with a word for somebody
 * new to singing, and to hear it again or take three notes under the mic.
 */
async function expectLineReady(page, kit, how) {
  await expectLinePhase(page, 'ready', `${how}, sung by Merc`, LINE_TIMEOUT_MS)
  await expectSaid(
    page,
    kit,
    'New to singing? Hear it a few times, or start with three notes.',
    how,
  )
  await settleAnimations(page, SUNG)
  const parts = await expectLayout(page, `${how}, the singer's to start`)
  const ways = await page.evaluate(
    (selectors) =>
      selectors.map(
        (selector) =>
          document.querySelector(selector)?.textContent?.trim() ?? null,
      ),
    [MIC_CAPTION, HEAR_AGAIN, OTHER_TUNE],
  )
  if (
    parts.mic === null ||
    ways.join('|') !== 'Sing it back|Hear it again|Three notes'
  ) {
    throw new Error(`${how}: the ways on read ${JSON.stringify(ways)}`)
  }
}

/**
 * The line sung: Merc's own first, then the mic opened inside the tap, the
 * count from four to one, the probe's voice, and the score, which the lane
 * agrees with: a bar lit for every note on pitch. Merc says what it means;
 * Continue and Once more come, and the mic is shut.
 */
async function singLine(page, kit, how, shots = null) {
  await expectLineReady(page, kit, how)
  await shots?.('onboarding-line')
  await page.evaluate(() => {
    window.__mpCount = []
    const seen = () => {
      const now = document
        .querySelector('[data-testid="onboarding-count"]')
        ?.textContent?.trim()
      if (now && window.__mpCount.at(-1) !== now) window.__mpCount.push(now)
    }
    new MutationObserver(seen).observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
    })
  })
  await page.locator(MIC).tap()
  await expectLinePhase(page, 'turn', `${how}, tapped`, kit.stepTimeoutMs)
  await page
    .waitForFunction(
      (selector) =>
        document.querySelector(selector)?.getAttribute('data-shown') === 'on',
      SUNG_SCORE,
      { timeout: LINE_TIMEOUT_MS },
    )
    .catch(async () => {
      const line = await page.evaluate(() => window.mpOnboardingLine?.())
      const said = await page.locator(LINE).textContent()
      throw new Error(
        `${how}: no score (Merc: "${said}", the line: ${JSON.stringify(line)})`,
      )
    })
  await page
    .locator(CONTINUE)
    .waitFor({ state: 'visible', timeout: kit.stepTimeoutMs })
    .catch(() => {
      throw new Error(`${how}: no Continue under the score`)
    })
  const seen = await page.evaluate(
    ([score, line]) => ({
      count: window.__mpCount,
      score: document.querySelector(score)?.textContent?.trim() ?? null,
      said: document.querySelector(line)?.textContent ?? null,
      line: window.mpOnboardingLine?.() ?? null,
      hits: document.querySelectorAll(
        '[data-testid="onboarding-sung-lane"] [data-hit="on"]',
      ).length,
      judged: document.querySelectorAll(
        '[data-testid="onboarding-sung-lane"] [data-hit]',
      ).length,
      micOn: document.querySelector('[data-testid="onboarding-mic"]') !== null,
      // The voice's strokes on screen, against the lane they are drawn on.
      lane: (() => {
        const lane = document.querySelector(
          '[data-testid="onboarding-sung-lane"]',
        )
        if (lane === null) return null
        const box = lane.getBoundingClientRect()
        const strokes = [...lane.querySelectorAll('polyline')].map((stroke) =>
          stroke.getBoundingClientRect(),
        )
        return {
          strokes: strokes.length,
          inside: Math.min(
            ...strokes.map((r) =>
              Math.min(
                r.left - box.left,
                box.right - r.right,
                r.top - box.top,
                box.bottom - r.bottom,
              ),
            ),
          ),
        }
      })(),
    }),
    [SUNG_SCORE, LINE],
  )
  if (seen.lane === null || seen.lane.strokes === 0) {
    throw new Error(`${how}: the lane drew no voice for "${seen.score}"`)
  }
  if (seen.lane.inside < -1) {
    throw new Error(
      `${how}: the voice's trace runs ${Math.round(-seen.lane.inside)} px outside the lane`,
    )
  }
  const match = /^(\d+) of 10 notes on pitch$/u.exec(seen.score ?? '')
  if (match === null) {
    throw new Error(`${how}: the score reads "${seen.score}"`)
  }
  const hit = Number(match[1])
  if (seen.line?.phase !== 'done' || seen.line.hit !== hit) {
    throw new Error(`${how}: the line is ${JSON.stringify(seen.line)}`)
  }
  if (seen.hits !== hit || seen.judged !== 10) {
    throw new Error(
      `${how}: the lane lights ${seen.hits} of ${seen.judged} bars for "${seen.score}"`,
    )
  }
  if (!seen.said || /listen first|the count/iu.test(seen.said)) {
    throw new Error(`${how}: Merc says "${seen.said}" of the score`)
  }
  if (seen.count.join(' ') !== '4 3 2 1') {
    throw new Error(`${how}: the count read ${JSON.stringify(seen.count)}`)
  }
  if (seen.micOn) throw new Error(`${how}: the mic is still there`)
  const parts = await expectLayout(page, `${how}, the score`)
  if (parts.again === null || parts.continue === null) {
    throw new Error(`${how}: no Once more beside Continue`)
  }
  return {
    score: seen.score,
    said: seen.said,
    tonic: seen.line.tonic,
    heard: seen.line.heard,
  }
}

/** The end counted once: done with the line sung, a Not now with it skipped. */
function expectEndCounted(events, sung, how) {
  const { done, notNow } = exitCounts(events)
  if (done !== (sung ? 1 : 0) || notNow !== (sung ? 0 : 1)) {
    throw new Error(
      `${how}: the line ${sung ? 'sung' : 'skipped'}, and counted done ${done} times and Not now ${notNow}`,
    )
  }
}

/**
 * The last beat: the onboarding over for good and counted once, by whether
 * the line was sung, though the layer is still up; pitch is one part of
 * singing, in the title, and Merc names the others; the doors, none bigger
 * than another, and the way out; every bar lit, and no Skip, which would have
 * nothing to skip to.
 */
async function expectNext(
  page,
  kit,
  events,
  how,
  { swap = 'view', sung = true } = {},
) {
  await expectBeat(page, kit, 'next', how)
  await expectSwap(page, kit, swap, how)
  await settleAnimations(page, LAYER)
  const flag = await flagNow(page)
  if (flag !== 'done') throw new Error(`${how}: the flag is ${flag}, not done`)
  expectEndCounted(events, sung, how)
  await expectStep(page, 4, how)
  if (await skipInReach(page)) throw new Error(`${how}: Skip on the last beat`)
  const parts = await expectLayout(page, how)
  const seen = await page.evaluate(() => ({
    title:
      document.querySelector('[data-testid="onboarding-title"]')?.textContent ??
      null,
    said:
      document.querySelector('[data-testid="onboarding-line"]')?.textContent ??
      null,
    doors: [...document.querySelectorAll('[data-door][data-testid]')]
      .filter((door) => door.closest('[data-testid="onboarding-next"]'))
      .map((door) => [
        door.getAttribute('data-door'),
        door.querySelector('strong')?.textContent ?? null,
      ]),
    way:
      document
        .querySelector('[data-testid="onboarding-all-rooms"]')
        ?.textContent?.trim() ?? null,
  }))
  if (seen.title !== NEXT_TITLE || !/breath/iu.test(seen.said ?? '')) {
    throw new Error(`${how}: it reads ${JSON.stringify(seen)}`)
  }
  if (
    JSON.stringify(seen.doors) !== JSON.stringify(DOORS) ||
    seen.way !== 'See all the rooms'
  ) {
    throw new Error(`${how}: the ways on are ${JSON.stringify(seen)}`)
  }
  const tall = [parts.doorWarmUp, parts.doorEar, parts.doorSong].map(
    (door) => door.height,
  )
  return `"${NEXT_TITLE}", three doors ${tall.join(', ')} px tall and the way out`
}

/**
 * A door of the last beat to another tab: gone, the flag done, that tab up
 * under the rail, no Sing room left behind it and nothing pushed.
 */
async function expectRoom(page, kit, room, how) {
  await page.locator(doorTo(room)).tap()
  await expectGone(page, kit, how)
  await page
    .waitForFunction(
      (hash) =>
        window.location.hash === hash &&
        document.querySelector('[data-testid="sing-room"]') === null,
      `#/${room}`,
      { timeout: kit.stepTimeoutMs },
    )
    .catch(async () => {
      const seen = await page.evaluate(() => ({
        hash: window.location.hash,
        room: document.querySelector('[data-testid="sing-room"]') !== null,
      }))
      throw new Error(`${how}: it landed on ${JSON.stringify(seen)}`)
    })
  if ((await page.locator(PATH).count()) > 0) {
    throw new Error(`${how}: the Warm-up's path is up`)
  }
  return `gone, flag done, #/${room} under the rail`
}

/**
 * Beat 9 opens only with the store's price in hand (onboarding-offer.ts),
 * and a browser has no store to price the plan: no offer comes up, nothing
 * is marked offered, and the layer goes on as one with nothing to offer.
 * The offer itself, over the layer with Merc by its art, is the suites'
 * (NativeOnboarding.offer.dom.test.tsx, with a stand-in store).
 */
async function expectNoOffer(page, kit, how) {
  await page.waitForTimeout(600)
  const seen = await page.evaluate(
    ([offer, shownKey]) => ({
      offer: document.querySelector(offer) !== null,
      shown: localStorage.getItem(shownKey),
    }),
    [OFFER, OFFER_SHOWN],
  )
  if (seen.offer) throw new Error(`${how}: a Cloud offer came up with no price`)
  if (seen.shown !== null) {
    throw new Error(`${how}: the install is marked ${seen.shown}`)
  }
  return 'no Cloud offer (no store here to price the plan), nothing marked'
}

/**
 * The anonymous identity, asked for once Keep has opened (S7b E11). The
 * probe's API has nothing to give, so the request going out is the whole
 * proof.
 */
async function expectMint(page, kit, mints, how) {
  const end = Date.now() + kit.stepTimeoutMs
  while (mints.length === 0 && Date.now() < end) {
    await page.waitForTimeout(100)
  }
  if (mints.length === 0) {
    throw new Error(`${how}: no anonymous identity was asked for`)
  }
}

/** None yet: the identity waits for the first offer (S7b E11). */
function expectNoMint(mints, how) {
  if (mints.length > 0) {
    throw new Error(
      `${how}: the anonymous identity was asked for before Keep (${mints.length})`,
    )
  }
}

/**
 * The whole run: the Sing door, one note, the range, the card and the range
 * asked for again, Keep and its Not now, the line, and the last beat's Warm
 * up door.
 */
async function walkRange(browser, args, frame, kit) {
  const { context, page, errors, mints, events, google } = await boot(
    browser,
    args,
    frame,
    kit,
  )
  const shoot = (name) => kit.shoot(page, shotsFor(args, frame), name)
  try {
    // ── Beat 1: Merc's welcome in the alley ───────────────────
    const welcome = await expectWelcome(page, args, frame, kit)
    await openAtSingDoor(page, frame, kit)
    await expectAloud(page, kit, 'ask', 'the Sing door')
    const { note, said, took } = await nameOneNote(page, kit)

    // ── The range, then the card, each by itself ──────────────
    await expectRangeNext(page, kit, note, 'the note named')
    const range = await measureRange(page, kit, 'range')
    await shoot('onboarding-range')
    const card = await reveal(page, kit, range)
    // The card that turns brings its own night, which fades in.
    const night = (await page.locator(TURNING).count()) > 0
    await expectSwap(page, kit, night ? 'fade' : 'view', 'the card')
    await expectStep(page, 3, 'the card')
    expectNoMint(mints, 'the card')
    await expectAloud(page, kit, 'voiceprint', 'the card')
    await shoot('onboarding-reveal')

    // ── Find my range again, and Skip on it: the card there was ──
    await page.locator(FIND_RANGE).tap()
    await expectBeat(page, kit, 'range', 'Find my range again')
    await tapSkip(page)
    const same = await reveal(page, kit, range)
    if (same !== card) {
      throw new Error(`Find my range again, skipped: ${same}, not ${card}`)
    }

    // ── Keep my voiceprint: Keep, beat 7, over the layer ──────
    await page.locator(CONTINUE).tap()
    const keep = await expectKeep(page, kit, 'Keep my voiceprint', {
      variant: 'voiceprint',
      arrival: 'reveal',
      range,
    })
    await expectSwap(page, kit, 'fade', 'Keep my voiceprint')
    await expectMint(page, kit, mints, 'Keep')
    await shoot('onboarding-keep')

    // ── Keep's Not now: the sung line, beat 8 ─────────────────
    await page.locator(KEEP_NOT_NOW).tap()
    await expectLine(page, kit, "Keep's Not now")
    await expectSwap(page, kit, 'fade', "Keep's Not now")
    const sung = await singLine(page, kit, 'the line', shoot)
    await page.waitForFunction(
      () => window.__mpSpoken.at(-1)?.line !== 'line-go',
      undefined,
      { timeout: kit.stepTimeoutMs },
    )
    await shoot('onboarding-line-result')

    // ── Continue: no price here, so no beat 9; the last beat ──
    await page.locator(CONTINUE).tap()
    const next = await expectNext(page, kit, events, 'Continue on the line')
    const offer = await expectNoOffer(page, kit, 'Continue on the line')
    await expectAloud(page, kit, 'next', 'Continue on the line')
    const aloud = expectAllAloud(await spokenSoFar(page, 'the whole run'))
    await shoot('onboarding-next')

    // ── Its first door: the Warm-up's path ────────────────────
    await page.locator(doorTo('warm-up')).tap()
    const landing = await expectLanding(page, args, frame, kit, 'Warm up')
    await expectRoomLive(page, kit, 'Back from the path')
    await expectGone(page, kit, 'Back from the path', 'transport')
    const counts = expectCounts(
      events,
      google,
      [
        'native_onboarding_install',
        'native_onboarding_welcome_view',
        'native_onboarding_welcome_complete',
        'native_onboarding_first_note_view',
        'native_onboarding_mic_granted',
        'native_onboarding_first_note_complete',
        'native_onboarding_range_view',
        'native_onboarding_range_complete',
        'native_onboarding_reveal_view',
        'native_onboarding_reveal_complete',
        'native_onboarding_keep_view_voiceprint',
        'native_onboarding_keep_not_now',
        'native_onboarding_line_view',
        'native_onboarding_line_complete',
        'native_onboarding_done',
        'native_onboarding_path_view',
      ],
      'the counts',
    )

    // ── Never again on this install ───────────────────────────
    // The run is live, so the corner chip's column is the way to Rooms: it
    // parks the run, and the rail's Sing comes back to it. A moved mouse brings
    // the chip back, if the run has hidden it.
    await page.mouse.move(120, 300)
    await page.mouse.move(160, 340)
    await page.locator('[data-testid="shell-chip"]').click()
    await page.locator('[data-column-item="rooms"]').click()
    await page
      .locator('[data-testid="rooms-alley"]')
      .waitFor({ state: 'visible', timeout: kit.stepTimeoutMs })
    await page.locator('[data-rail-item="stage"]').click()
    await page
      .locator('[data-testid="sing-room"]')
      .waitFor({ state: 'visible', timeout: kit.stepTimeoutMs })
    await page.waitForTimeout(500)
    if ((await page.locator(LAYER).count()) !== 0) {
      throw new Error('again: the onboarding opened a second time')
    }
    if (errors.length > 0) throw new Error(`page error: ${errors.join(' | ')}`)
    const band = events.find((event) =>
      event.startsWith('native_onboarding_line_sung_'),
    )
    if (band === undefined) throw new Error('the counts: no band for the line')
    const crossed =
      range.crossed === null
        ? ''
        : ` (on his way, mid-move: ${range.crossed}; clear once he arrived)`
    return [
      `beat 1: ${welcome}; the Sing door: up over the held room, rail aside; hello and the example; one tap of the mic, which says it listens and stops by itself: ${note} named in ${took} ("${said}"); the range by itself, by a View Transition: ${range.low} to ${range.high} from two slides${crossed}, kept as a voiceprint; the card by itself, by a View Transition: ${card}, no identity asked for yet; Find my range again, and Skip on it: the same card; Keep my voiceprint: Keep by a cross-fade, ${keep}; the anonymous identity asked for as it opened; Keep's Not now: the sung line, Merc's own first with the mic shut, then a tap and a count from three, from MIDI ${sung.tonic}, "${sung.score}" (Merc: "${sung.said}"), the lane agreeing, the mic shut; Continue: ${offer}; the last beat, ${next}; Merc aloud, once each and never over the singer: ${aloud}; Warm up: ${landing}, the room live under the transport, flag done; ${counts}, the line's band ${band.replace('native_onboarding_line_sung_', '')}; parked and back, not again`,
    ]
  } finally {
    await context.close()
  }
}

/** Nothing offered and nothing marked, on an install held out of the offer. */
async function expectHeldOut(page, how) {
  const held = await page.evaluate(
    ([offer, shownKey]) => ({
      offer: document.querySelector(offer) !== null,
      shown: localStorage.getItem(shownKey),
    }),
    [OFFER, OFFER_SHOWN],
  )
  if (held.offer || held.shown !== null) {
    throw new Error(`${how}: ${JSON.stringify(held)}`)
  }
}

/**
 * One note, then Skip on the range: Merc's word, the line, then Keep's Save
 * your progress, whose "Find your range first" runs the range in the layer,
 * its mic opened in that tap; the card, Keep again with the voiceprint, and
 * Keep's Not now to the last beat, whose Ear Lab door is taken.
 */
async function walkSkip(browser, args, frame, kit) {
  const { context, page, errors, mints, events } = await boot(
    browser,
    args,
    frame,
    kit,
    { group: 'holdout' },
  )
  try {
    await openAtSingDoor(page, frame, kit)
    const { note } = await nameOneNote(page, kit)
    await expectRangeNext(page, kit, note, 'the note named')
    await tapSkip(page)
    await expectSaid(page, kit, SKIPPED, 'Skip on the range')
    await expectLayout(page, 'the range skipped')
    expectNoMint(mints, 'Skip on the range')

    // ── The line first: an account asked for after one note is early ──
    await expectLine(page, kit, 'Skip on the range')
    const sung = await singLine(page, kit, 'the line after a skip')
    await page.locator(CONTINUE).tap()

    // ── Keep after the line, Save your progress, over the layer ──
    const keep = await expectKeep(page, kit, 'Continue on the line', {
      variant: 'progress',
      arrival: 'plain',
    })
    await expectMint(page, kit, mints, 'Keep after the line')
    await kit.shoot(page, shotsFor(args, frame), 'onboarding-keep-skipped')

    // ── Find your range first: this layer's range, mic in that tap ──
    await page.locator(KEEP_FIND_RANGE).tap()
    await expectBeat(page, kit, 'range', 'Find your range first')
    await page
      .locator(KEEP)
      .waitFor({ state: 'hidden', timeout: kit.stepTimeoutMs })
      .catch(() => {
        throw new Error('Find your range first: Keep stayed up')
      })
    const entry = await page.evaluate(
      (layer) => document.querySelector(layer)?.getAttribute('data-entry'),
      LAYER,
    )
    if (entry !== 'onboarding') {
      throw new Error(`Find your range first: the range opened as ${entry}`)
    }
    const range = await measureRange(page, kit, 'the range from Keep')
    const card = await reveal(page, kit, range)

    // ── Keep my voiceprint: Keep again, the voiceprint flown in ──
    await page.locator(CONTINUE).tap()
    const again = await expectKeep(page, kit, 'Keep my voiceprint', {
      variant: 'voiceprint',
      arrival: 'reveal',
      range,
    })

    // ── Keep's Not now: the end, on an install held out of the offer ──
    await page.locator(KEEP_NOT_NOW).tap()
    const next = await expectNext(
      page,
      kit,
      events,
      "Keep's Not now, held out",
      { swap: 'fade' },
    )
    await expectHeldOut(page, "Keep's Not now, held out")
    await spokenSoFar(page, 'Skip on the range')
    const room = await expectRoom(page, kit, 'ear-lab', 'Train your ear')
    if (errors.length > 0) throw new Error(`page error: ${errors.join(' | ')}`)
    const crossed =
      range.crossed === null
        ? ''
        : ` (on his way, mid-move: ${range.crossed}; clear once he arrived)`
    return [
      `${note} named, then Skip on the range: "${SKIPPED}", no identity asked for yet; the sung line, "${sung.score}"; its Continue: Keep, ${keep}; the anonymous identity asked for as it opened; Find your range first: the layer's own range (entry onboarding), its mic opened in that tap, ${range.low} to ${range.high}${crossed}; the card: ${card}; Keep my voiceprint: Keep again, ${again}; Keep's Not now on an install held out: no offer, nothing marked, the last beat, ${next}; Train your ear: ${room}`,
    ]
  } finally {
    await context.close()
  }
}

/**
 * Skip on every step after the note: each is one tap, the range's own word
 * cut short by a second; no Keep and no question on the way, the last beat
 * all the same, and its Karaoke door. A line nobody sang is no finish: it is
 * counted as a Not now.
 */
async function walkSkipAll(browser, args, frame, kit) {
  const { context, page, errors, mints, events } = await boot(
    browser,
    args,
    frame,
    kit,
  )
  try {
    await openAtSingDoor(page, frame, kit)
    const { note } = await nameOneNote(page, kit)
    await tapSkip(page)
    await expectRangeNext(page, kit, note, 'Skip on the named note')
    await tapSkip(page)
    await expectSaid(page, kit, SKIPPED, 'Skip on the range')
    await tapSkip(page)
    await expectLine(page, kit, 'Skip twice on the range')
    await tapSkip(page)
    const next = await expectNext(page, kit, events, 'Skip on the line', {
      sung: false,
    })
    const offer = await expectNoOffer(page, kit, 'Skip on the line')
    expectNoMint(mints, 'Skip all the way')
    const back = await page.evaluate(() => window.mpOnboardingLine?.() ?? null)
    if (back !== null && back.phase !== 'ready') {
      throw new Error(`Skip on the line: Merc is still in ${back.phase}`)
    }
    await expectAloud(page, kit, 'next', 'Skip all the way')
    await spokenSoFar(page, 'Skip all the way')
    const room = await expectRoom(page, kit, 'karaoke', 'Sing karaoke')
    expectEndCounted(events, false, 'Skip all the way')
    const counts = exitCounts(events)
    if (counts.asked !== 0) {
      throw new Error(`Skip all the way: counted ${JSON.stringify(counts)}`)
    }
    if (errors.length > 0) throw new Error(`page error: ${errors.join(' | ')}`)
    return [
      `${note} named, Skip: the range at once; Skip twice: the line; Skip while Merc sings it: ${offer}, no Keep, nothing asked, the last beat, ${next}; Sing karaoke: ${room}, counted as a Not now once and never done`,
    ]
  } finally {
    await context.close()
  }
}

/**
 * Settings' Save your progress opens Keep, the first offer, so the
 * anonymous identity is asked for then. Its "Find your range first" runs
 * the range on its own: the range and the reveal, then Keep again, the
 * voiceprint flown in. The onboarding is left due, and when it comes, its
 * first note ends on the range kept: See my voice reveals it, the twin it
 * was kept with, then Keep. Keep's Not now brings the line, and Skip on it
 * the last beat, whose way out is the alley.
 */
async function walkKeepRange(browser, args, frame, kit) {
  const { context, page, errors, mints, events } = await boot(
    browser,
    args,
    frame,
    kit,
  )
  const visible = (selector, timeout = kit.stepTimeoutMs) =>
    page.locator(selector).waitFor({ state: 'visible', timeout })
  try {
    await page.locator('[data-rail-item="more"]').click()
    await visible('[data-more-item="settings"]')
    await page.locator('[data-more-item="settings"]').click()
    await visible('[data-settings-row="save-progress"]')
    expectNoMint(mints, 'Settings')
    await page.locator('[data-settings-row="save-progress"]').click()
    await visible(KEEP)
    await expectMint(page, kit, mints, 'Keep from Settings')
    await visible(KEEP_FIND_RANGE).catch(() => {
      throw new Error('Keep: no "Find your range first" without a voiceprint')
    })
    await page.locator(KEEP_FIND_RANGE).click()

    await visible(LAYER).catch(() => {
      throw new Error('Find your range first: no range came up')
    })
    const opened = await page.evaluate(
      ([layer, steps]) => ({
        entry: document.querySelector(layer)?.getAttribute('data-entry'),
        beat: document.querySelector(layer)?.getAttribute('data-beat'),
        steps: document.querySelector(steps) !== null,
        mic: document
          .querySelector('[data-testid="onboarding-mic"]')
          ?.getAttribute('data-state'),
      }),
      [LAYER, STEPS],
    )
    if (
      opened.entry !== 'range' ||
      opened.beat !== 'range' ||
      opened.steps ||
      opened.mic !== 'ready'
    ) {
      throw new Error(`Find your range first: ${JSON.stringify(opened)}`)
    }
    await page
      .locator(KEEP)
      .waitFor({ state: 'hidden', timeout: kit.stepTimeoutMs })
    await expectLayout(page, 'the range from Keep')

    await page.locator(MIC).tap()
    const range = await measureRange(page, kit, 'the range from Keep')
    const card = await reveal(page, kit, range)
    await page.locator(CONTINUE).tap()
    await page
      .waitForFunction(
        (selector) => document.querySelector(selector) === null,
        LAYER,
        { timeout: kit.stepTimeoutMs },
      )
      .catch(() => {
        throw new Error('Keep my voiceprint: the range is still up')
      })

    const keep = await expectKeep(page, kit, 'Keep my voiceprint', {
      variant: 'voiceprint',
      arrival: 'reveal',
      range,
      over: false,
    })
    const flag = await flagNow(page)
    if (flag !== 'due') {
      throw new Error(`the range from Keep: the onboarding is ${flag}, not due`)
    }
    await kit.shoot(page, shotsFor(args, frame), 'keep-after-range')

    // ── Not now, then the rail's Sing: the onboarding, due ────
    await page.locator(KEEP_NOT_NOW).tap()
    await page
      .locator(KEEP)
      .waitFor({ state: 'hidden', timeout: kit.stepTimeoutMs })
    await page.locator('[data-rail-item="stage"]').click()
    await expectUp(page, kit, "the rail's Sing, a range kept")
    // His first line needs the clock that tap starts, as the Sing door's does.
    await expectAloud(page, kit, 'ask', "the rail's Sing")
    const { note } = await nameOneNote(page, kit, { saved: true })
    await kit.shoot(page, shotsFor(args, frame), 'onboarding-saved-note')

    // ── See my voice: the range kept, the twin it was kept with ──
    const kept = await reveal(page, kit, range, SEE_SAVED)
    if (kept !== card) {
      throw new Error(`See my voice: the range kept reads ${kept}, not ${card}`)
    }
    await page.locator(CONTINUE).tap()
    const again = await expectKeep(page, kit, 'Keep, the range kept', {
      variant: 'voiceprint',
      arrival: 'reveal',
      range,
    })
    await page.locator(KEEP_NOT_NOW).tap()

    // ── The line, Skip on it, and the last beat's way out ─────
    await expectLine(page, kit, "Keep's Not now")
    await tapSkip(page)
    const next = await expectNext(page, kit, events, 'Skip on the line', {
      sung: false,
    })
    const offer = await expectNoOffer(page, kit, 'Skip on the line')
    await spokenSoFar(page, 'from Keep')
    await page.locator(ALL_ROOMS).tap()
    const alley = await expectAlley(page, kit, 'See all the rooms')
    expectEndCounted(events, false, 'See all the rooms')
    const counts = exitCounts(events)
    if (counts.exit !== 0 || counts.end !== 0) {
      throw new Error(`Skip on the line: counted ${JSON.stringify(counts)}`)
    }
    if (errors.length > 0) throw new Error(`page error: ${errors.join(' | ')}`)
    return [
      `Keep from Settings, the anonymous identity asked for as it opened; "Find your range first": the range on its own (no steps), ${range.low} to ${range.high}; the card: ${card}; Keep my voiceprint: Keep again, ${keep}; the onboarding still due. Then the rail's Sing: ${note} named, the first note ending on See my voice and Find my range again; See my voice: ${kept}, as kept; Keep my voiceprint: Keep, ${again}; Keep's Not now: the sung line; Skip on it: ${offer}, the last beat, ${next}; See all the rooms: ${alley}`,
    ]
  } finally {
    await context.close()
  }
}

/**
 * A mic that opens and hears nothing: Skip, out of reach until the mic was
 * answered, now asks first. Keep going, and the mic listens on; Skip again
 * and Yes, skip: the alley, counted as Not now's, with no Cloud offer (a
 * browser has no store price).
 */
async function walkUnheard(browser, args, frame, kit) {
  const { context, page, errors, events } = await boot(
    browser,
    args,
    frame,
    kit,
    { silent: true },
  )
  try {
    await openAtSingDoor(page, frame, kit)
    await page.locator(MIC).tap()
    await expectListening(page, kit, 'nothing heard')
    if (!(await skipInReach(page))) {
      throw new Error('nothing heard: Skip out of reach, the mic answered')
    }
    await tapSkip(page)
    await answerAsk(page, kit, 'Skip', ASK_KEEP)
    await expectListening(page, kit, 'Skip, Keep going')
    await tapSkip(page)
    await answerAsk(page, kit, 'Skip again', ASK_SKIP)
    const alley = await expectAlley(page, kit, 'Skip, then Yes, skip')
    const offer = await expectNoOffer(page, kit, 'Skip, then Yes, skip')
    await kit.shoot(page, shotsFor(args, frame), 'onboarding-exit-alley')
    const counts = exitCounts(events)
    if (
      counts.notNow !== 1 ||
      counts.asked !== 1 ||
      counts.kept !== 1 ||
      counts.exit !== 0 ||
      counts.end !== 0 ||
      counts.done !== 0
    ) {
      throw new Error(`nothing heard: counted ${JSON.stringify(counts)}`)
    }
    if (errors.length > 0) throw new Error(`page error: ${errors.join(' | ')}`)
    return [
      `a mic that hears nothing, then Skip: "${ASK_TITLE}", the focus on Keep going; Keep going: the mic listens on; Skip again and Yes, skip: ${alley}, ${offer}`,
    ]
  } finally {
    await context.close()
  }
}

/**
 * The rail's Sing, a note named, then Back, which is Not now: the question,
 * the run held under it for as long as it is up, and Yes, skip: the alley.
 */
async function walkNotNow(browser, args, frame, kit) {
  const { context, page, errors, events } = await boot(
    browser,
    args,
    frame,
    kit,
  )
  try {
    await page.locator('[data-rail-item="stage"]').click()
    await expectUp(page, kit, "the rail's Sing")
    const { note } = await nameOneNote(page, kit)
    const back = await page.evaluate(() => window.mpShellBack())
    if (back !== 'onboarding') throw new Error(`Back answered '${back}'`)
    await page
      .locator(ASK)
      .waitFor({ state: 'visible', timeout: kit.stepTimeoutMs })
    // Longer than a result's moment (moment.ts MOMENT_MS, 3 s).
    await page.waitForTimeout(4000)
    await expectBeat(page, kit, 'first-note', 'the question over a named note')
    await answerAsk(page, kit, 'Back on a named note', ASK_SKIP)
    const alley = await expectAlley(page, kit, 'Not now')
    const offer = await expectNoOffer(page, kit, 'Not now')
    const counts = exitCounts(events)
    if (
      counts.notNow !== 1 ||
      counts.asked !== 1 ||
      counts.kept !== 0 ||
      counts.exit !== 0 ||
      counts.end !== 0 ||
      counts.done !== 0
    ) {
      throw new Error(`Not now: counted ${JSON.stringify(counts)}`)
    }
    if (errors.length > 0) throw new Error(`page error: ${errors.join(' | ')}`)
    return [
      `the rail's Sing, ${note} named, then Back: "${ASK_TITLE}", the focus on Keep going, the range held back while it is up; Yes, skip: ${alley}, ${offer}`,
    ]
  } finally {
    await context.close()
  }
}

/**
 * Back is Not now, on the screen before the mic's alert too: the question
 * first, Back over it keeping the beat, then Back and Yes, skip. On an
 * install held out of the offer: the alley, nothing asked for and nothing
 * marked.
 */
async function walkBack(browser, args, frame, kit) {
  const { context, page, errors, events, mints } = await boot(
    browser,
    args,
    frame,
    kit,
    { group: 'holdout' },
  )
  try {
    await page.locator('[data-rail-item="stage"]').click()
    await expectUp(page, kit, 'Back')
    const back = () => page.evaluate(() => window.mpShellBack())
    const outcome = await back()
    if (outcome !== 'onboarding') {
      throw new Error(`Back answered '${outcome}'`)
    }
    await answerAsk(page, kit, 'Back', ASK_KEEP)
    if ((await page.locator(LAYER).count()) !== 1) {
      throw new Error('Back, Keep going: the layer went')
    }
    const over = await back()
    if (over !== 'onboarding') throw new Error(`Back again answered '${over}'`)
    const kept = await page
      .locator(ASK)
      .waitFor({ state: 'visible', timeout: kit.stepTimeoutMs })
      .then(async () => {
        const closed = await back()
        await page
          .locator(ASK)
          .waitFor({ state: 'hidden', timeout: kit.stepTimeoutMs })
        return closed
      })
    if (kept !== 'onboarding' || (await page.locator(LAYER).count()) !== 1) {
      throw new Error(`Back over the question answered '${kept}'`)
    }
    if ((await back()) !== 'onboarding') throw new Error('Back: no question')
    await answerAsk(page, kit, 'Back, then Yes, skip', ASK_SKIP)
    const alley = await expectAlley(page, kit, 'Back')
    const shown = await page.evaluate(
      (key) => localStorage.getItem(key),
      OFFER_SHOWN,
    )
    const counts = exitCounts(events)
    if (shown !== null || counts.exit !== 0 || mints.length > 0) {
      throw new Error(
        `Back, held out: ${JSON.stringify({ shown, counts, mints: mints.length })}`,
      )
    }
    if (errors.length > 0) throw new Error(`page error: ${errors.join(' | ')}`)
    return [
      `Back answers 'onboarding' before the mic's alert: "${ASK_TITLE}"; Keep going and Back over it keep the beat; Yes, skip on an install held out of the offer: no offer, nothing asked for or marked; ${alley}`,
    ]
  } finally {
    await context.close()
  }
}

/**
 * A refused microphone, then Skip, which has no step to go to: no offer
 * after a refusal (S7b E5), nothing asked or marked, and the alley.
 */
async function walkRefusedSkip(browser, args, frame, kit) {
  const { context, page, errors, events, mints } = await boot(
    browser,
    args,
    frame,
    kit,
    { refuse: true },
  )
  try {
    await page.locator('[data-rail-item="stage"]').click()
    await expectUp(page, kit, 'refused, then Skip')
    await page.locator(MIC).tap()
    await page
      .locator(OPEN_SETTINGS)
      .waitFor({ state: 'visible', timeout: kit.stepTimeoutMs })
      .catch(() => {
        throw new Error('refused, then Skip: no Open Settings')
      })
    await tapSkip(page)
    const alley = await expectAlley(page, kit, 'Skip after a refusal')
    const shown = await page.evaluate(
      (key) => localStorage.getItem(key),
      OFFER_SHOWN,
    )
    const counts = exitCounts(events)
    if (shown !== null || counts.exit !== 0 || mints.length > 0) {
      throw new Error(
        `Skip after a refusal: ${JSON.stringify({ shown, counts, mints: mints.length })}`,
      )
    }
    if (errors.length > 0) throw new Error(`page error: ${errors.join(' | ')}`)
    return [
      `a refused mic, then Skip: no offer, nothing asked or marked; ${alley}`,
    ]
  } finally {
    await context.close()
  }
}

/**
 * A refused microphone: why, one Open Settings, and Continue without the
 * mic, the one way on to the landing, with no offer (REQ-NFL-043, S7b E5).
 */
async function walkRefused(browser, args, frame, kit) {
  const { context, page, errors, events } = await boot(
    browser,
    args,
    frame,
    kit,
    { refuse: true },
  )
  try {
    await page.locator('[data-rail-item="stage"]').click()
    await expectUp(page, kit, 'refused')
    await page.locator(MIC).tap()
    await page
      .locator(OPEN_SETTINGS)
      .waitFor({ state: 'visible', timeout: kit.stepTimeoutMs })
      .catch(() => {
        throw new Error('refused: no Open Settings')
      })
    // Open Settings alone, full width: the app looks at the mic again as
    // it comes back, so there is no Try again to share its row.
    if ((await page.locator('[data-testid="onboarding-retry"]').count()) > 0) {
      throw new Error('refused: a Try again beside Open Settings')
    }
    // Merc says why himself: the notice under him is only its ways back.
    const said = await page.locator(LINE).textContent()
    if (said !== "I can't hear you. The microphone is off in Settings.") {
      throw new Error(`refused: Merc says "${said}"`)
    }
    await expectLayout(page, 'refused')
    const grant = await page.evaluate(() =>
      localStorage.getItem('pitchperfect_sing_mic_granted'),
    )
    if (grant === 'true') throw new Error('refused: a grant was remembered')
    await kit.shoot(page, shotsFor(args, frame), 'onboarding-without-mic')
    // One tap on (REQ-NFL-043): the alley, not the path whose one button
    // needs the mic, with no offer of either kind.
    await page.locator(WITHOUT_MIC).tap()
    const alley = await expectAlley(page, kit, 'Continue without the mic')
    const offered = await page.evaluate(
      ([offer, keep]) =>
        document.querySelector(offer) !== null ||
        document.querySelector(keep) !== null,
      [OFFER, KEEP],
    )
    if (offered) throw new Error('Continue without the mic: an offer came up')
    // Nothing was sung: over for good, and not counted as finished.
    const counts = exitCounts(events)
    if (counts.done !== 0 || counts.notNow !== 1) {
      throw new Error(`Continue without the mic: ${JSON.stringify(counts)}`)
    }
    if (errors.length > 0) throw new Error(`page error: ${errors.join(' | ')}`)
    return [
      `a refused mic: Merc says why, one Open Settings, and Continue without the mic; that: ${alley}, no offer, flag done, counted as not finished`,
    ]
  } finally {
    await context.close()
  }
}

/** Every walk, by the name `--onboarding-walk` takes. */
const WALKS = [
  ['the range', walkRange],
  ['Skip on the range', walkSkip],
  ['Skip all the way', walkSkipAll],
  ['from Keep', walkKeepRange],
  ['nothing heard', walkUnheard],
  ['Not now', walkNotNow],
  ['Back', walkBack],
  ['refused', walkRefused],
  ['refused, then Skip', walkRefusedSkip],
]

export async function walkOnboarding(browser, args, frame, kit) {
  const where = `${frame.width}x${frame.height}`
  const steps = []
  const problems = []
  const asked = WALKS.filter(
    ([name]) => args.onboardingWalk === null || args.onboardingWalk === name,
  )
  if (asked.length === 0) {
    throw new Error(
      `onboarding: no walk "${args.onboardingWalk}", only ${WALKS.map(([name]) => name).join('; ')}`,
    )
  }
  for (const [name, walk] of asked) {
    try {
      steps.push(
        ...(await walk(browser, args, frame, kit)).map(
          (line) => `[${where}] onboarding, ${name}: ${line}`,
        ),
      )
    } catch (error) {
      problems.push(`${name}: ${error.message.split('\n')[0]}`)
    }
  }
  if (problems.length > 0) {
    throw new Error(`[${where}] onboarding: ${problems.join(' | ')}`)
  }
  return steps
}
