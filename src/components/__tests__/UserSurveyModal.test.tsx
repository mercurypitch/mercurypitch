// ============================================================
// UserSurveyModal — two questions, dismissal hardening + feedback mode
// ============================================================
//
// The GH #97 survey asks two things, both optional: who the singer is ("I am
// a…", pick any, the older survey's five roles under their old ids) and what
// they were trying to do the last time the app got in their way. The plan
// asks what they want to work on, not who they are, so the role is asked
// here. The answer is saved as `{ kind: 'gh97-v2', background, gotInTheWay }`,
// with `background: []` when no role is picked.

import { fireEvent, render, screen, waitFor, within, } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/db/services/survey-service', () => ({
  submitSurvey: vi.fn(async () => ({ id: 'r1' })),
}))

import UserSurveyModal from '@/components/UserSurveyModal'
import { submitSurvey } from '@/db/services/survey-service'
import { notifications, resetNotifications } from '@/stores/notifications-store'
import { APP_KEYS, overheard, press, stopOverhearing, } from '@/tests/utils/trap-keys'

const sent = vi.mocked(submitSurvey)

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  // Back to the factory's answer, with no calls and no queued answers left by
  // an earlier test: restoreAllMocks does not reset a vi.fn().
  sent.mockReset()
  resetNotifications()
})
afterEach(() => {
  vi.runOnlyPendingTimers()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

const QUESTION =
  'What were you trying to do the last time the app got in your way?'

const skip = () => screen.getByTestId('survey-skip')
const submit = () => screen.getByTestId('survey-submit')
const field = () => screen.getByLabelText<HTMLTextAreaElement>(QUESTION)
const typeAnswer = (text: string) =>
  fireEvent.input(field(), { target: { value: text } })

/** The roles ("I am a…"), by name, in the order they are listed. */
const ROLE_NAMES = [
  'Singer / Vocalist',
  'Guitarist',
  'Musician (multi-instrument)',
  'Producer / Songwriter',
  'Just exploring',
]
const roles = () => screen.getByRole('group', { name: 'I am a…' })
const role = (name: string) => within(roles()).getByRole('button', { name })
const closeX = () => screen.getByRole('button', { name: 'Close survey' })

// The older survey's use question, which the plan asks now. Checked by name
// and not by counting buttons, so a control added later breaks nothing here.
const USE_OPTIONS = [
  'Singing practice',
  'Guitar practice',
  'Jam sessions',
  'Karaoke singing',
  'Ear training',
]

/**
 * Space on a button, as a browser answers it, which jsdom does not: the
 * keydown and, unless a handler cancels it, the keyup and then the click
 * that is the button's own press.
 */
function spaceOn(button: HTMLElement): void {
  const space = { key: ' ', code: 'Space' }
  if (!fireEvent.keyDown(button, space)) return
  if (!fireEvent.keyUp(button, space)) return
  fireEvent.click(button)
}

describe('UserSurveyModal — the two questions', () => {
  it('asks who the singer is, then about the last time the app got in the way', () => {
    render(() => <UserSurveyModal onClose={vi.fn()} />)

    expect(
      screen.getByRole('heading', { name: 'Two questions' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Both optional. One answer is enough.'),
    ).toBeInTheDocument()
    expect(roles()).toHaveAccessibleDescription('Pick any')
    const buttons = within(roles()).getAllByRole('button')
    expect(buttons.map((b) => b.textContent)).toEqual(ROLE_NAMES)
    for (const button of buttons) {
      // Native buttons, so a keyboard reaches and presses them unaided.
      expect(button).toHaveAttribute('type', 'button')
      expect(button).toHaveAttribute('aria-pressed', 'false')
    }
    // getByRole throws when there is more than one text field.
    expect(field()).toBe(screen.getByRole('textbox'))
    expect(field()).toHaveAttribute(
      'placeholder',
      'For example, load my own song',
    )
    expect(field()).toHaveAttribute('maxlength', '500')
  })

  it('does not ask the use and feature questions, which the plan and this box replaced', () => {
    render(() => <UserSurveyModal onClose={vi.fn()} />)

    expect(
      screen.queryAllByRole('button', {
        name: (name) => USE_OPTIONS.includes(name),
      }),
    ).toHaveLength(0)
    expect(screen.getByTestId('user-survey-modal')).not.toHaveTextContent(
      /I plan to use|most like to see/,
    )
  })

  it('picks and unpicks a role, and says which in aria-pressed', () => {
    render(() => <UserSurveyModal onClose={vi.fn()} />)

    fireEvent.click(role('Guitarist'))

    expect(role('Guitarist')).toHaveAttribute('aria-pressed', 'true')
    expect(role('Singer / Vocalist')).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(role('Guitarist'))

    expect(role('Guitarist')).toHaveAttribute('aria-pressed', 'false')
  })

  it.each<[string, 'onboarding' | 'feedback']>([
    ['the app', 'onboarding'],
    ['the singer', 'feedback'],
  ])(
    'saves words alone as the new survey kind, roles empty, when %s opened it',
    async (_, mode) => {
      const onClose = vi.fn()
      render(() => <UserSurveyModal mode={mode} onClose={onClose} />)
      typeAnswer('  load my own song  ')

      fireEvent.click(submit())

      await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
      expect(sent).toHaveBeenCalledTimes(1)
      // Strict: `background` is there and empty when no role is picked, so a
      // report tells "asked and skipped" from a row saved before it was asked.
      expect(sent.mock.calls[0][0]).toStrictEqual({
        kind: 'gh97-v2',
        background: [],
        gotInTheWay: 'load my own song',
      })
      // Submit is a press: sent as the singer's, even while the API is out
      // of reach after a request that got no answer (api-reachability.ts).
      expect(sent.mock.calls[0][1]).toStrictEqual({ userAction: true })
    },
  )

  it('sends a pick alone, the roles in the list order and the box empty', async () => {
    const onClose = vi.fn()
    render(() => <UserSurveyModal onClose={onClose} />)
    expect(submit()).toBeDisabled()

    fireEvent.click(role('Just exploring'))
    fireEvent.click(role('Guitarist'))
    fireEvent.click(role('Singer / Vocalist'))
    fireEvent.click(role('Guitarist'))
    expect(submit()).not.toBeDisabled()
    fireEvent.click(submit())

    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    expect(sent.mock.calls[0][0]).toStrictEqual({
      kind: 'gh97-v2',
      background: ['singer', 'exploring'],
      gotInTheWay: '',
    })
  })

  // A report counts these ids together with the older survey's, which saved
  // the same five: spelled out, so a renamed id fails here.
  it('saves every role under the id the older survey used, in the list order', async () => {
    const onClose = vi.fn()
    render(() => <UserSurveyModal mode="feedback" onClose={onClose} />)

    for (const name of [...ROLE_NAMES].reverse()) fireEvent.click(role(name))
    typeAnswer('load my own song')
    fireEvent.click(submit())

    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    expect(sent.mock.calls[0][0]).toStrictEqual({
      kind: 'gh97-v2',
      background: ['singer', 'guitarist', 'musician', 'producer', 'exploring'],
      gotInTheWay: 'load my own song',
    })
  })

  // The button has to come back after a failed send, with the text still in it.
  // The first send is held open to see "Sending..." and let it fail (the
  // service answers null), then the same answer goes again.
  it('lets the singer send again after a failed send', async () => {
    let fail!: (saved: null) => void
    sent.mockReturnValueOnce(
      new Promise<null>((resolve) => {
        fail = resolve
      }),
    )
    const onClose = vi.fn()
    render(() => <UserSurveyModal onClose={onClose} />)
    typeAnswer('load my own song')

    fireEvent.click(submit())
    expect(submit()).toBeDisabled()
    expect(submit()).toHaveTextContent('Sending...')
    fail(null)

    await waitFor(() => expect(submit()).not.toBeDisabled())
    expect(submit()).toHaveTextContent('Submit')
    expect(field().value).toBe('load my own song')
    expect(onClose).not.toHaveBeenCalled()
    expect(notifications()).toContainEqual(
      expect.objectContaining({
        message:
          'Could not send right now. Your answer is still here, so try again.',
        type: 'error',
      }),
    )

    fireEvent.click(submit())

    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    expect(sent).toHaveBeenCalledTimes(2)
  })

  // A close while the answer is sending takes the survey away, answer and all,
  // so a send that then fails cannot say the answer is still there. It says
  // where to send it again instead.
  it('says where to send again when the survey closed before the send failed', async () => {
    let fail!: (saved: null) => void
    sent.mockReturnValueOnce(
      new Promise<null>((resolve) => {
        fail = resolve
      }),
    )
    const onClose = vi.fn()
    render(() => <UserSurveyModal mode="feedback" onClose={onClose} />)
    typeAnswer('load my own song')

    fireEvent.click(submit())
    fireEvent.click(skip())
    expect(onClose).toHaveBeenCalledTimes(1)
    fail(null)

    await waitFor(() =>
      expect(notifications()).toContainEqual(
        expect.objectContaining({
          message:
            "Your answer didn't send, and the survey has closed. Send it again from Share feedback in Settings → Account.",
          type: 'error',
        }),
      ),
    )
    expect(notifications()).not.toContainEqual(
      expect.objectContaining({
        message: expect.stringContaining('still here') as unknown,
      }),
    )
  })
})

describe('UserSurveyModal — accidental dismissal', () => {
  // The modal can arrive while hands are already moving; a click meant for the
  // app must not land on Skip and burn the one prompt this browser ever gets.
  it('holds Skip inert until the arming delay passes', async () => {
    const onClose = vi.fn()
    render(() => <UserSurveyModal onClose={onClose} />)

    expect(skip()).toBeDisabled()
    fireEvent.click(skip())
    expect(onClose).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(3200)
    await waitFor(() => expect(skip()).not.toBeDisabled())
    fireEvent.click(skip())
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('counts down so the disabled button explains itself', () => {
    render(() => <UserSurveyModal onClose={vi.fn()} />)
    expect(skip().textContent).toMatch(/Skip \(\d\)/)
  })

  // The tooltip is the one place the button says why it is disabled.
  it('explains the wait in the Skip tooltip', () => {
    render(() => <UserSurveyModal onClose={vi.fn()} />)
    expect(skip()).toHaveAttribute(
      'title',
      'Just a moment, so this is not dismissed by accident',
    )
  })

  // A click outside lost the answer typed so far, and closed the timed prompt
  // for good. It never closes the survey now: Skip, the X or Escape does.
  it('stays open on a backdrop click, before and after arming', async () => {
    const onClose = vi.fn()
    render(() => <UserSurveyModal onClose={onClose} />)
    const overlay = screen.getByTestId('user-survey-modal')

    fireEvent.click(overlay)
    await vi.advanceTimersByTimeAsync(3200)
    fireEvent.click(overlay)
    typeAnswer('load my own song')
    fireEvent.click(overlay)

    expect(onClose).not.toHaveBeenCalled()
    expect(field()).toHaveValue('load my own song')
  })

  it('stays open on a backdrop click when opened from Account', () => {
    const onClose = vi.fn()
    render(() => <UserSurveyModal mode="feedback" onClose={onClose} />)

    fireEvent.click(screen.getByTestId('user-survey-modal'))

    expect(onClose).not.toHaveBeenCalled()
  })

  // maff's rule: a click outside never closes the survey, Escape or a close
  // X does. The X is Skip in the corner, so it waits as Skip does.
  it.each<[string, 'onboarding' | 'feedback']>([
    ['the app', 'onboarding'],
    ['the singer', 'feedback'],
  ])('shows a close X, named and drawn, when %s opened it', (_, mode) => {
    render(() => <UserSurveyModal mode={mode} onClose={vi.fn()} />)

    expect(closeX()).toHaveAttribute('type', 'button')
    // An icon and no text: no "×" glyph for a screen reader to read out.
    expect(closeX().textContent).toBe('')
    expect(closeX().querySelector('svg')).not.toBeNull()
  })

  it('holds the X inert until the arming delay passes, then closes and saves nothing', async () => {
    const onClose = vi.fn()
    render(() => <UserSurveyModal onClose={onClose} />)

    expect(closeX()).toHaveAttribute('aria-disabled', 'true')
    expect(closeX()).toHaveAttribute(
      'title',
      'Just a moment, so this is not dismissed by accident',
    )
    fireEvent.click(closeX())
    expect(onClose).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(3200)
    await waitFor(() => expect(closeX()).not.toHaveAttribute('aria-disabled'))
    expect(closeX()).not.toHaveAttribute('title')
    fireEvent.click(role('Singer / Vocalist'))
    typeAnswer('load my own song')
    fireEvent.click(closeX())

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(sent).not.toHaveBeenCalled()
  })

  it('closes from the X at once when opened from Account', () => {
    const onClose = vi.fn()
    render(() => <UserSurveyModal mode="feedback" onClose={onClose} />)

    expect(closeX()).not.toHaveAttribute('aria-disabled')
    fireEvent.click(closeX())

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(sent).not.toHaveBeenCalled()
  })
})

// The survey opens by itself over a tab that may be playing. The app's
// shortcuts listen on the window, so a key that leaves the survey plays or
// pauses the tab behind it, or opens the microphone.
describe('UserSurveyModal — the app behind it', () => {
  afterEach(stopOverhearing)

  it('takes the focus as it opens, so a Space, an M or an Escape never reaches the app', async () => {
    render(() => <UserSurveyModal onClose={vi.fn()} />)
    await Promise.resolve()
    const heard = overheard()

    expect(screen.getByRole('dialog')).toContainElement(
      document.activeElement as HTMLElement,
    )
    for (const key of APP_KEYS) {
      fireEvent.keyDown(document.activeElement ?? document.body, key)
    }
    expect(heard).toEqual([])
  })

  it('opens on its heading, not the field, so a phone keeps its keyboard down', async () => {
    render(() => <UserSurveyModal onClose={vi.fn()} />)
    await Promise.resolve()

    expect(screen.getByRole('heading', { name: 'Two questions' })).toHaveFocus()
    expect(field()).not.toHaveFocus()
  })

  it('keeps the focus in it when a press lands on its words', async () => {
    render(() => <UserSurveyModal onClose={vi.fn()} />)
    await Promise.resolve()
    const heard = overheard()

    press(screen.getByText('Both optional. One answer is enough.'))

    for (const key of APP_KEYS) {
      fireEvent.keyDown(document.activeElement ?? document.body, key)
    }
    expect(heard).toEqual([])
  })

  // The roles are native buttons: the browser presses one on Space, and the
  // survey's root keeps the key from the window, where the app's shortcuts
  // listen. A handler that cancelled the Space would stop the press too.
  it('toggles a role with Space and keeps the key from the app behind', async () => {
    render(() => <UserSurveyModal onClose={vi.fn()} />)
    await Promise.resolve()
    const heard = overheard()
    const singer = role('Singer / Vocalist')
    singer.focus()

    spaceOn(singer)
    expect(singer).toHaveAttribute('aria-pressed', 'true')
    spaceOn(singer)
    expect(singer).toHaveAttribute('aria-pressed', 'false')
    for (const key of APP_KEYS) fireEvent.keyDown(singer, key)

    expect(heard).toEqual([])
    expect(singer).toHaveFocus()
  })

  // The trap cycles Tab through the survey's own controls in the order they
  // stand: the X, the roles, the box, then the buttons. From the account
  // Close is live and Submit is off until there is an answer, so Close is the
  // last stop, and Tab from it comes round to the X.
  it('cycles Tab from the X through the roles to Close', async () => {
    render(() => <UserSurveyModal mode="feedback" onClose={vi.fn()} />)
    await Promise.resolve()

    const stops = Array.from(
      screen
        .getByRole('dialog')
        .querySelectorAll<HTMLElement>('button:not([disabled]), textarea'),
    ).map(
      (el) =>
        el.getAttribute('aria-label') ??
        (el.tagName === 'TEXTAREA' ? 'the box' : el.textContent),
    )
    expect(stops).toEqual(['Close survey', ...ROLE_NAMES, 'the box', 'Close'])

    skip().focus()
    fireEvent.keyDown(skip(), { key: 'Tab' })
    expect(closeX()).toHaveFocus()

    fireEvent.keyDown(closeX(), { key: 'Tab', shiftKey: true })
    expect(skip()).toHaveFocus()
  })

  it('closes on Escape only once Skip would, in the prompt the app opens', async () => {
    const onClose = vi.fn()
    render(() => <UserSurveyModal onClose={onClose} />)
    await Promise.resolve()

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    expect(onClose).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(3200)
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  // Escape also puts a field's suggestions away and cancels a composition.
  // Closing on it lost the answer, and in the prompt the app opens, closing
  // marks the survey seen for good.
  it('stays open on Escape once something is typed, wherever the focus is', async () => {
    const onClose = vi.fn()
    render(() => <UserSurveyModal mode="feedback" onClose={onClose} />)
    await Promise.resolve()

    field().focus()
    typeAnswer('The tuner lost my low notes')
    fireEvent.keyDown(field(), { key: 'Escape' })
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })

    expect(onClose).not.toHaveBeenCalled()
    expect(field()).toHaveValue('The tuner lost my low notes')
  })

  // A pick is an answer as much as words are: Escape would throw it away.
  it('stays open on Escape while a role is picked, and closes on it once none is', async () => {
    const onClose = vi.fn()
    render(() => <UserSurveyModal onClose={onClose} />)
    await vi.advanceTimersByTimeAsync(3200)

    fireEvent.click(role('Guitarist'))
    role('Guitarist').focus()
    fireEvent.keyDown(role('Guitarist'), { key: 'Escape' })
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })

    expect(onClose).not.toHaveBeenCalled()
    expect(role('Guitarist')).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(role('Guitarist'))
    fireEvent.keyDown(role('Guitarist'), { key: 'Escape' })

    expect(onClose).toHaveBeenCalledTimes(1)
  })
})

describe('UserSurveyModal — empty responses', () => {
  it('will not send a response with nothing in it', () => {
    render(() => <UserSurveyModal onClose={vi.fn()} />)
    expect(submit()).toBeDisabled()
    fireEvent.click(submit())
    expect(sent).not.toHaveBeenCalled()
  })

  it('keeps Submit off until something is typed', () => {
    render(() => <UserSurveyModal onClose={vi.fn()} />)
    expect(submit()).toBeDisabled()

    typeAnswer('load my own song')

    expect(submit()).not.toBeDisabled()
  })

  it('turns Submit on with a role picked, and off again when it is unpicked', () => {
    render(() => <UserSurveyModal onClose={vi.fn()} />)

    fireEvent.click(role('Producer / Songwriter'))
    expect(submit()).not.toBeDisabled()

    fireEvent.click(role('Producer / Songwriter'))
    expect(submit()).toBeDisabled()
    fireEvent.click(submit())
    expect(sent).not.toHaveBeenCalled()
  })

  // Spaces and line breaks are what a mis-tap leaves behind.
  it('keeps Submit off when only spaces are typed', () => {
    render(() => <UserSurveyModal onClose={vi.fn()} />)

    typeAnswer('   \n  ')

    expect(submit()).toBeDisabled()
    fireEvent.click(submit())
    expect(sent).not.toHaveBeenCalled()
  })

  // Either question is enough, so the tooltip names neither.
  it('tells the singer to answer a question first', () => {
    render(() => <UserSurveyModal onClose={vi.fn()} />)
    expect(submit()).toHaveAttribute('title', 'Answer a question first')
  })
})

describe('UserSurveyModal — feedback mode', () => {
  // Opened deliberately from Settings: they are already looking at it, so a
  // delay would only be in the way.
  it('is dismissable immediately and drops the title the app gives it', () => {
    const onClose = vi.fn()
    render(() => <UserSurveyModal mode="feedback" onClose={onClose} />)

    expect(skip()).not.toBeDisabled()
    expect(skip().textContent).toContain('Close')
    expect(screen.queryByText('Two questions')).not.toBeInTheDocument()
    expect(screen.getByText('Share your feedback')).toBeInTheDocument()

    fireEvent.click(skip())
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('says what the feedback is for, with the product named in full', () => {
    render(() => <UserSurveyModal mode="feedback" onClose={vi.fn()} />)

    const dialog = screen.getByTestId('user-survey-modal')

    expect(dialog).toHaveTextContent(
      'Tell us what would make Mercury Pitch better. No account needed.',
    )
    expect(dialog).not.toHaveTextContent('Both optional. One answer is enough.')
  })

  // Who the singer is matters as much when they open it themselves.
  it('asks the roles too', () => {
    render(() => <UserSurveyModal mode="feedback" onClose={vi.fn()} />)

    expect(within(roles()).getAllByRole('button')).toHaveLength(5)
  })

  it('still refuses an empty response', () => {
    render(() => <UserSurveyModal mode="feedback" onClose={vi.fn()} />)
    expect(submit()).toBeDisabled()
  })
})
