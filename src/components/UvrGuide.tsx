// ============================================================
// UVR Guide — how the Karaoke tab actually works, start to finish
// ============================================================
//
// This replaces a seven-step tour of controls that no longer exist: the old
// guide walked through a "Separation Mode" picker, two intensity sliders and a
// "Transition Smoothness" slider, all of which fed signals nothing ever read
// (`applyUvrSettings` had no caller). It told users to open a settings panel
// and tune four things before they could sing.
//
// The real flow is: bring a song in, wait for separation, open the mixer, sing.
// That is what this describes, in that order, naming the buttons on screen.
//
// Keep it honest: if a step here cannot be followed by looking at the UI, the
// guide is wrong and should be fixed rather than worked around. A native
// build with Cloud adds a song through Import a song, and its server does
// the separating: there is no Upload tab and no choice of where the work
// happens. A native build without Cloud has no way to add a song and no
// Cloud GPU. So its first two steps name the example songs and where they
// are, and its Mercury Sing step says nothing of separating a song. Each is
// a plain conditional on the constants, which that build folds away: its
// bundle carries none of the words that point a singer at adding a song
// (assert-bundle.mjs CLOUD OFF).
//
// In every native build a song is sung in the Karaoke room, on the zen
// stage, not in the web's mixer: the stage mic mutes the vocal, there is no
// A and B loop and no lyrics panel, and a playlist hands its first song to
// the room and stops. The native app has no Karaoke Night either. So its
// Sing it step names the room's controls, and it has no step for set lists
// and the stage.
// ============================================================

import type { Component } from 'solid-js'
import { createSignal, For } from 'solid-js'
import { IconArrowLeft, IconArrowRight, } from '@/components/hidden-features-icons'
import { IS_NATIVE_BUILD, KARAOKE_IMPORT } from '@/lib/native-build'
import { Headphones, ImportFile, Music, MusicBoard, Playlist, SingMic, StageCurtains, Voice, } from './icons'
import styles from './UvrGuide.module.css'

interface UvrGuideProps {
  onClose?: () => void
}

export const UvrGuide: Component<UvrGuideProps> = (props) => {
  const [activeStep, setActiveStep] = createSignal(0)

  // What the tab does and how a song comes to be in it, where one can be
  // added: every build but a native one without Cloud. The web's way is its
  // Upload tab, separated on the device or the Cloud GPU; a native build
  // with Cloud imports from Files and its server separates.
  const addASong = () => [
    {
      title: 'What the Karaoke tab does',
      icon: <Music />,
      content: (
        <div class={styles.guideSection}>
          <p class={styles.guideText}>
            It turns <strong>a song file you own</strong> into a karaoke track:
            the vocals and the backing are split into separate stems, so you can
            mute the original singer, keep the band, and have the app score your
            pitch against the real melody.
          </p>
          <div class={styles.guideFeatures}>
            <div class={styles.featureCard}>
              <span class={styles.featureIcon}>
                <ImportFile />
              </span>
              {/* What each picker takes: the import's checks on the phone
                  (karaoke-import-checks.ts) add M4A. */}
              {IS_NATIVE_BUILD ? (
                <span>Bring your own MP3, M4A, WAV or FLAC</span>
              ) : (
                <span>Bring your own MP3, WAV or FLAC</span>
              )}
            </div>
            <div class={styles.featureCard}>
              <span class={styles.featureIcon}>
                <Voice />
              </span>
              <span>Vocals and backing split apart</span>
            </div>
            <div class={styles.featureCard}>
              <span class={styles.featureIcon}>
                <Headphones />
              </span>
              <span>Lyrics, pitch trail and a score</span>
            </div>
          </div>
          {/* The native app separates on its server alone: no on-device
              separation, and no choice of where it happens. */}
          {IS_NATIVE_BUILD ? (
            <p class={styles.guideTip}>
              <strong>Nothing is streamed or downloaded for you.</strong> You
              supply the audio, and our server separates it.
            </p>
          ) : (
            <p class={styles.guideTip}>
              <strong>Nothing is streamed or downloaded for you.</strong> You
              supply the audio; separation happens on your own device unless you
              choose the studio GPU.
            </p>
          )}
        </div>
      ),
    },
    {
      title: 'Add a song',
      icon: <ImportFile />,
      // The web's Upload tab, and the native app's Import a song, above the
      // studio's songs and in the room's Songs list (KaraokeStudio.tsx,
      // KaraokeLibrarySheet.tsx). Its picker is Files, its sheet says what
      // the songs use and sends nothing until Separate, and each one's row
      // in the room's Your songs says how far it has got (KaraokeImport.tsx,
      // KaraokeLibraryImports.tsx).
      content: IS_NATIVE_BUILD ? (
        <div class={styles.guideSection}>
          <h4 class={styles.useCaseTitle}>Import a song</h4>
          <div class={styles.quickSteps}>
            <div class={styles.step}>
              <div class={styles.stepNumber}>1</div>
              <div class={styles.stepContent}>
                <strong>Tap Import a song</strong>
                <p>
                  Above the songs here, and in the Karaoke room&rsquo;s Songs
                  list.
                </p>
              </div>
            </div>
            <div class={styles.step}>
              <div class={styles.stepNumber}>2</div>
              <div class={styles.stepContent}>
                <strong>Pick songs from Files</strong>
                <p>
                  MP3, M4A, WAV or FLAC, up to 12 minutes each. A sheet says
                  what they use, and nothing is sent until you tap Separate.
                </p>
              </div>
            </div>
            <div class={styles.step}>
              <div class={styles.stepNumber}>3</div>
              <div class={styles.stepContent}>
                <strong>Tap Separate</strong>
                <p>
                  Our server splits each one into voice and music. Its row under
                  Your songs, in the Karaoke room, shows how far it has got.
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div class={styles.guideSection}>
          <h4 class={styles.useCaseTitle}>Upload tab</h4>
          <div class={styles.quickSteps}>
            <div class={styles.step}>
              <div class={styles.stepNumber}>1</div>
              <div class={styles.stepContent}>
                <strong>Open Upload</strong>
                <p>
                  The second tab in this panel's header, beside <em>Sing</em>.
                </p>
              </div>
            </div>
            <div class={styles.step}>
              <div class={styles.stepNumber}>2</div>
              <div class={styles.stepContent}>
                <strong>Drop files, or click the upload box</strong>
                <p>
                  MP3, WAV or FLAC, up to 15 at a time. Everything you drop is
                  queued and prepared in order.
                </p>
              </div>
            </div>
            <div class={styles.step}>
              <div class={styles.stepNumber}>3</div>
              <div class={styles.stepContent}>
                <strong>Wait for separation</strong>
                <p>
                  A progress row appears per song. A four to five minute track
                  takes a couple of minutes on a typical laptop.
                </p>
              </div>
            </div>
          </div>
          <p class={styles.guideTip}>
            <strong>On a TV or a tablet with no file manager,</strong> the file
            picker may not open at all: the browser has nothing to open. Add the
            song on a phone or computer while signed in, then open it here from
            your library.
          </p>
        </div>
      ),
    },
  ]

  // The same two steps in a native build without Cloud, which has the
  // example songs and no way to add one: what the tab does with them, and
  // where they are.
  const theExamples = () => [
    {
      title: 'What the Karaoke tab does',
      icon: <Music />,
      content: (
        <div class={styles.guideSection}>
          <p class={styles.guideText}>
            It plays <strong>the example songs</strong> as karaoke tracks: each
            one has its vocals and its backing as separate stems, so you can
            mute the original singer, keep the band, and have the app score your
            pitch against the real melody.
          </p>
          <div class={styles.guideFeatures}>
            <div class={styles.featureCard}>
              <span class={styles.featureIcon}>
                <Music />
              </span>
              <span>Example songs, part of the app</span>
            </div>
            <div class={styles.featureCard}>
              <span class={styles.featureIcon}>
                <Voice />
              </span>
              <span>Vocals and backing split apart</span>
            </div>
            <div class={styles.featureCard}>
              <span class={styles.featureIcon}>
                <Headphones />
              </span>
              <span>Lyrics, pitch trail and a score</span>
            </div>
          </div>
          <p class={styles.guideTip}>
            <strong>Nothing is streamed or downloaded.</strong> The example
            songs play offline.
          </p>
        </div>
      ),
    },
    {
      title: 'The example songs',
      icon: <Music />,
      content: (
        <div class={styles.guideSection}>
          <h4 class={styles.useCaseTitle}>In the Karaoke room</h4>
          <div class={styles.quickSteps}>
            <div class={styles.step}>
              <div class={styles.stepNumber}>1</div>
              <div class={styles.stepContent}>
                <strong>Tap the song&rsquo;s title</strong>
                <p>The Songs list opens. The examples are under Examples.</p>
              </div>
            </div>
            <div class={styles.step}>
              <div class={styles.stepNumber}>2</div>
              <div class={styles.stepContent}>
                <strong>Pick an example</strong>
                <p>It is ready to sing, with its lyrics.</p>
              </div>
            </div>
            <div class={styles.step}>
              <div class={styles.stepNumber}>3</div>
              <div class={styles.stepContent}>
                <strong>Or choose one in the studio</strong>
                <p>It goes back to the Karaoke room to be sung.</p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
  ]

  const steps = [
    ...(IS_NATIVE_BUILD && !KARAOKE_IMPORT ? theExamples() : addASong()),
    // The web's choice of where the work happens. A native build draws no
    // such choice, here or in its Settings: with Cloud its server separates
    // every song, for the songs of the subscription, not for credits.
    ...(IS_NATIVE_BUILD
      ? []
      : [
          {
            title: 'On-device or studio',
            icon: <MusicBoard />,
            content: (
              <div class={styles.guideSection}>
                <p class={styles.guideText}>
                  One choice decides where the work happens. It lives in the
                  panel header, and in <strong>Settings &rarr; Karaoke</strong>.
                </p>
                <div class={styles.guideModeCards}>
                  <div class={`${styles.modeCard} ${styles.guideMode}`}>
                    <div class={styles.modeIcon}>
                      <MusicBoard />
                    </div>
                    <div class={styles.modeInfo}>
                      <strong>On this device</strong>
                      <span>
                        Free and private. Runs the separation model in your
                        browser, on the GPU when one is available. Needs a
                        reasonably capable machine, not a television.
                      </span>
                    </div>
                  </div>
                  <div class={`${styles.modeCard} ${styles.guideMode}`}>
                    <div class={styles.modeIcon}>
                      <Headphones />
                    </div>
                    <div class={styles.modeInfo}>
                      <strong>Cloud GPU</strong>
                      <span>
                        Uses credits; Settings › Credits shows what a song
                        costs. Faster, cleaner, and the only option on hardware
                        that cannot run the model locally. Requires an account.
                      </span>
                    </div>
                  </div>
                </div>
                <p class={styles.guideTip}>
                  <strong>Prepared once, playable anywhere.</strong> A separated
                  song is stored on the device that made it; sign in to reach it
                  from another one.
                </p>
              </div>
            ),
          },
        ]),
    {
      title: 'Sing it',
      icon: <Voice />,
      // The web sings in its mixer. A native build sings in the Karaoke
      // room's zen stage (KaraokeRoomStage.tsx): the vocal is the stage mic
      // on the right, tap to mute and drag for its level; no A and B loop
      // (a hosted stage has no More); and no lyrics panel, only the
      // stage's own search when a song has none (KaraokeMobileStage.tsx).
      content: (
        <div class={styles.guideSection}>
          <h4 class={styles.useCaseTitle}>
            {IS_NATIVE_BUILD ? 'In the Karaoke room' : 'Inside the mixer'}
          </h4>
          <div class={styles.useCases}>
            <div class={styles.useCase}>
              <div class={styles.useCaseIcon}>
                <Headphones />
              </div>
              {IS_NATIVE_BUILD ? (
                <div class={styles.useCaseContent}>
                  <strong>Mute the vocal</strong>
                  <p>
                    Tap the stage mic on the right to mute the vocal and sing it
                    yourself. Drag it to keep the vocal low as a guide while you
                    learn it.
                  </p>
                </div>
              ) : (
                <div class={styles.useCaseContent}>
                  <strong>Balance the stems</strong>
                  <p>
                    Each stem has its own fader and mute. Mute the vocal to sing
                    it yourself; keep it low as a guide while you learn it.
                  </p>
                </div>
              )}
            </div>
            <div class={styles.useCase}>
              <div class={styles.useCaseIcon}>
                <Voice />
              </div>
              <div class={styles.useCaseContent}>
                <strong>Turn the mic on</strong>
                <p>
                  Your pitch is drawn against the extracted melody as you sing,
                  and scored per note when the take ends.
                </p>
              </div>
            </div>
            {IS_NATIVE_BUILD ? null : (
              <div class={styles.useCase}>
                <div class={styles.useCaseIcon}>
                  <MusicBoard />
                </div>
                <div class={styles.useCaseContent}>
                  <strong>Loop the hard bar</strong>
                  <p>
                    Set <strong>A</strong> and <strong>B</strong> on the
                    transport to repeat one phrase until it is yours.
                  </p>
                </div>
              </div>
            )}
            <div class={styles.useCase}>
              <div class={styles.useCaseIcon}>
                <Music />
              </div>
              <div class={styles.useCaseContent}>
                <strong>Add lyrics</strong>
                {IS_NATIVE_BUILD ? (
                  <p>
                    The room finds synced lyrics where they exist. For a song
                    without them, it offers to search LRCLIB, or to add your
                    own.
                  </p>
                ) : (
                  <p>
                    The lyrics panel fetches synced words where they exist, or
                    generates timings from the vocal stem itself.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      ),
    },
    // Playlists and Karaoke Night, the web's. The native app has no Karaoke
    // Night (StemMixer.tsx), and its room has no playlists: the studio's
    // playlist hands its first song to the room and stops (UvrPanel.tsx).
    ...(IS_NATIVE_BUILD
      ? []
      : [
          {
            title: 'Set lists and the stage',
            icon: <Playlist />,
            content: (
              <div class={styles.guideSection}>
                <p class={styles.guideText}>
                  Once a few songs are prepared, they stop being files and start
                  being a night out.
                </p>
                <div class={styles.guideModeCards}>
                  <div class={`${styles.modeCard} ${styles.guideMode}`}>
                    <div class={styles.modeIcon}>
                      <Playlist />
                    </div>
                    <div class={styles.modeInfo}>
                      <strong>Playlists</strong>
                      <span>
                        Build a set list from your prepared songs; it plays
                        straight through, one song into the next.
                      </span>
                    </div>
                  </div>
                  <div class={`${styles.modeCard} ${styles.guideMode}`}>
                    <div class={styles.modeIcon}>
                      <StageCurtains />
                    </div>
                    <div class={styles.modeInfo}>
                      <strong>Karaoke Night</strong>
                      <span>
                        The full-screen theatre stage. Same songs, no app
                        chrome. The link is in this panel's header.
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ),
          },
        ]),
    {
      title: 'Mercury Sing',
      icon: <SingMic />,
      content: (
        <div class={styles.guideSection}>
          {/* What this view can find: the fingerprints a separation makes
              from the vocal, while the indexing setting is on (the default),
              on both builds. On the phone, the room's Mercury Sing sheet also
              fingerprints each song with notes as it starts listening, and
              keeps what it finished if it closes (mercury-sing-engine.ts), and
              the studio is reached from the room, so the phone's words name
              the gear and both ways in. A phone without Cloud separates
              nothing, so its words name only the room's way. Each opening
              names the feature first and ties it to the tab's short label,
              Sing. */}
          {IS_NATIVE_BUILD ? (
            KARAOKE_IMPORT ? (
              <p class={styles.guideText}>
                <strong>Mercury Sing</strong> finds one of your songs when you
                sing or hum it. In the studio it&rsquo;s called{' '}
                <strong>Sing</strong>, under View in the gear. It knows each
                song you separate in the studio, unless you turn that off in
                Settings. It also learns each song with notes while Mercury Sing
                is open in the Karaoke room.
              </p>
            ) : (
              <p class={styles.guideText}>
                <strong>Mercury Sing</strong> finds a song when you sing or hum
                it. In the studio it&rsquo;s called <strong>Sing</strong>, under
                View in the gear. It learns each song with notes while Mercury
                Sing is open in the Karaoke room.
              </p>
            )
          ) : (
            <p class={styles.guideText}>
              The <strong>Sing</strong> tab is <strong>Mercury Sing</strong>: it
              finds a song in <em>your own library</em> from your voice. With
              indexing on, each song you separate is fingerprinted from its
              vocal stem, so humming the chorus is enough to pull it back up.
            </p>
          )}
          <div class={styles.quickSteps}>
            <div class={styles.step}>
              <div class={styles.stepNumber}>1</div>
              <div class={styles.stepContent}>
                <strong>Tap the microphone</strong>
                <p>Sing or hum a few seconds of the melody.</p>
              </div>
            </div>
            <div class={styles.step}>
              <div class={styles.stepNumber}>2</div>
              <div class={styles.stepContent}>
                <strong>Pick the match</strong>
                <p>Candidates are ranked by how closely the melody lines up.</p>
              </div>
            </div>
            <div class={styles.step}>
              <div class={styles.stepNumber}>3</div>
              {/* The phone's studio hands a match back to the Karaoke room;
                  the web opens it in the mixer. */}
              {IS_NATIVE_BUILD ? (
                <div class={styles.stepContent}>
                  <strong>Back to the room</strong>
                  <p>The Karaoke room plays the match, ready to sing.</p>
                </div>
              ) : (
                <div class={styles.stepContent}>
                  <strong>Straight to the mixer</strong>
                  <p>The match opens its prepared session, ready to sing.</p>
                </div>
              )}
            </div>
          </div>
          {/* Each build names its own Settings. The web's voice phrase opens
              Mercury Sing's full-screen listener, not this view; the phone
              has no voice control here, so it names none. */}
          {IS_NATIVE_BUILD ? (
            <p class={styles.guideTip}>
              <strong>Getting songs ready is a setting.</strong> More &rarr;
              Settings &rarr; Karaoke &rarr; Mercury Sing decides whether new
              songs are made ready to find.
            </p>
          ) : (
            <>
              <p class={styles.guideTip}>
                <strong>Say &ldquo;Mercury sing&rdquo;</strong> with voice
                control on, and a full-screen listener opens from any tab of the
                app or from the Karaoke Night stage.
              </p>
              <p class={styles.guideTip}>
                <strong>Indexing is a setting.</strong> Settings &rarr; Karaoke
                &rarr; Mercury Sing controls whether new songs are
                fingerprinted, and whether their stems are denoised first.
              </p>
            </>
          )}
        </div>
      ),
    },
  ]

  return (
    <div class={styles.uvrGuideContainer}>
      {/* Unified Header — icons + current step title with arrows */}
      <div class={styles.guideStepHeader}>
        <button
          class={styles.guideStepArrow}
          onClick={() => setActiveStep((s) => Math.max(0, s - 1))}
          disabled={activeStep() === 0}
          aria-label="Previous step"
        >
          <IconArrowLeft />
        </button>
        <div class={styles.guideStepTitleArea}>
          <h3 class={styles.guideStepTitle}>
            <span class={styles.guideStepDynamicIcon}>
              {steps[activeStep()].icon}
            </span>
            {steps[activeStep()].title}
          </h3>
          <span class={styles.guideStepBadge}>
            {activeStep() + 1} / {steps.length}
          </span>
        </div>
        <button
          class={styles.guideStepArrow}
          onClick={() =>
            setActiveStep((s) => Math.min(steps.length - 1, s + 1))
          }
          disabled={activeStep() === steps.length - 1}
          aria-label="Next step"
        >
          <IconArrowRight />
        </button>
      </div>

      {/* Step Dots */}
      <div class={styles.guideStepDots}>
        <For each={steps}>
          {(_, i) => (
            <button
              class={
                activeStep() === i()
                  ? `${styles.guideStepDot} ${styles.guideStepDotActive}`
                  : styles.guideStepDot
              }
              onClick={() => setActiveStep(i())}
              aria-label={`Go to step ${i() + 1}`}
            />
          )}
        </For>
      </div>

      {/* Content Area */}
      <div class={styles.guideContent}>{steps[activeStep()].content}</div>

      {/* Navigation Buttons */}
      <div class={styles.guideNavButtons}>
        <button
          class={`${styles.guideBtn} ${styles.guideBtnPrimary}`}
          onClick={() => {
            if (activeStep() === steps.length - 1) {
              props.onClose?.()
            } else {
              setActiveStep((s) => Math.min(steps.length - 1, s + 1))
            }
          }}
        >
          {activeStep() === steps.length - 1 ? (
            'Close'
          ) : (
            <>
              Next <IconArrowRight />
            </>
          )}
        </button>
      </div>
    </div>
  )
}
