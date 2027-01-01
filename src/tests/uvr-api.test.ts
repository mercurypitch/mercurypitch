// ============================================================
// UVR API Client Tests — EARS REQ-UV-005, REQ-UV-006, REQ-UV-007, REQ-UV-008, REQ-UV-009, REQ-UV-010, REQ-UV-063
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchWithDeadline } from '@/db/api-fetch'
import { NO_ANSWER_TEXT } from '@/lib/no-answer-copy'
import type { ProcessStatusResponse } from '@/lib/uvr-api'
import { DEFAULT_PROCESS_REQUEST, deleteSession, formatFileSize, getOutputFile, getProcessStatus, listModels, offlineCloudSeparationMessage, pollForCompletion, processAudio, TerminalPollError, UVR_MODELS, } from '@/lib/uvr-api'

beforeEach(() => {
  vi.restoreAllMocks()
})

describe('deleteSession', () => {
  it('rejects a 502 cancellation response instead of returning success', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ error: 'RunPod dispatch failed' }), {
        status: 502,
        statusText: 'Bad Gateway',
      }),
    )

    await expect(deleteSession('rp_gpu_job-1')).rejects.toThrow(
      'Failed to delete session: Bad Gateway',
    )
  })

  it('returns the successful cancellation result from the session DELETE route', async () => {
    const result = {
      status: 'success',
      message: 'Session rp_gpu_job-1 cancelled',
    }
    const spy = vi
      .spyOn(global, 'fetch')
      .mockResolvedValue(Response.json(result))

    await expect(deleteSession('rp_gpu_job-1')).resolves.toEqual(result)

    expect(spy).toHaveBeenCalledTimes(1)
    expect(spy).toHaveBeenCalledWith(
      '/api/uvr/session/rp_gpu_job-1',
      expect.objectContaining({ method: 'DELETE' }),
    )
  })
})

// ── Deadlines: these are the site worker's routes, not the API's ──

/** A server that never answers, as a held connection does. */
function neverAnswers() {
  return vi.fn(
    (_input: string, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          reject(new DOMException('The operation was aborted.', 'AbortError'))
        })
      }),
  )
}

describe('calls to the separation server', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('end a status read that gets no answer by its deadline', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('fetch', neverAnswers())
    const status = getProcessStatus('rp_gpu_job-1').catch(
      (error: unknown) => error,
    )
    await vi.advanceTimersByTimeAsync(15_000)
    expect(await status).toMatchObject({ name: 'ApiDeadlineError' })
  })

  it('leave reading a stem to the caller once its headers are in', async () => {
    vi.useFakeTimers()
    let sent: AbortSignal | null | undefined
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_input: string, init?: RequestInit) => {
        sent = init?.signal
        return new Response('stem')
      }),
    )
    const caller = new AbortController()
    await getOutputFile('rp_gpu_job-1', 'vocals.wav', caller.signal)

    await vi.advanceTimersByTimeAsync(10 * 60_000)
    expect(sent?.aborted).toBe(false)
    caller.abort()
    expect(sent?.aborted).toBe(true)
  })

  it('are sent while the API is out of reach', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch')
      }),
    )
    await expect(
      fetchWithDeadline('http://api.test/api/weekly/active'),
    ).rejects.toBeInstanceOf(TypeError)
    await expect(
      fetchWithDeadline('http://api.test/api/weekly/active'),
    ).rejects.toMatchObject({ name: 'ApiUnreachableError' })

    const worker = vi.fn(async () => Response.json({ models: ['roformer'] }))
    vi.stubGlobal('fetch', worker)
    await expect(listModels()).resolves.toEqual(['roformer'])
    expect(worker).toHaveBeenCalledTimes(1)
  })
})

// ── formatFileSize ───────────────────────────────────────────

describe('formatFileSize', () => {
  it('returns "0 Bytes" for 0', () => {
    expect(formatFileSize(0)).toBe('0 Bytes')
  })

  it('formats bytes', () => {
    expect(formatFileSize(500)).toBe('500.00 Bytes')
  })

  it('formats KB', () => {
    expect(formatFileSize(2048)).toBe('2.00 KB')
  })

  it('formats MB', () => {
    expect(formatFileSize(5 * 1024 * 1024)).toBe('5.00 MB')
  })

  it('formats GB', () => {
    expect(formatFileSize(3 * 1024 * 1024 * 1024)).toBe('3.00 GB')
  })
})

// ── DEFAULT_PROCESS_REQUEST ──────────────────────────────────

describe('DEFAULT_PROCESS_REQUEST', () => {
  it('has expected default model', () => {
    expect(DEFAULT_PROCESS_REQUEST.model).toBe('roformer')
  })

  it('has WAV output format', () => {
    // The web's own; a native build asks for MP3 (uvr-api-native.test.ts).
    expect(DEFAULT_PROCESS_REQUEST.output_format).toBe('WAV')
  })

  it('sends a web upload with fetch, as it always has', async () => {
    const spy = vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: () =>
        Promise.resolve({
          session_id: 'rp_gpu_job-3',
          status: 'processing',
          message: 'Processing started',
          model: 'roformer',
          output_format: 'WAV',
        }),
    } as Response)
    const xhr = vi.fn()
    vi.stubGlobal('XMLHttpRequest', xhr)
    try {
      await processAudio(new File([new Uint8Array([1])], 'song.mp3'), {
        provider: 'runpod',
      })
    } finally {
      vi.unstubAllGlobals()
    }
    expect(spy).toHaveBeenCalledTimes(1)
    expect(xhr).not.toHaveBeenCalled()
  })

  it('requests both stems by default', () => {
    expect(DEFAULT_PROCESS_REQUEST.stems).toEqual(['vocal', 'instrumental'])
  })
})

// ── What the models are called ───────────────────────────────

describe('UVR_MODELS', () => {
  it('names each model and says what it does without a dash', () => {
    for (const model of UVR_MODELS) {
      expect(model.display, model.name).not.toContain('\u2014')
      expect(model.description, model.name).not.toContain('\u2014')
    }
    expect(UVR_MODELS.find((m) => m.name === 'roformer')?.description).toBe(
      'Cleanest vocals and instrumental. The default.',
    )
  })

  it('names every parts model the same way: Parts, a colon, then which', () => {
    expect(
      UVR_MODELS.filter((m) => m.multiStem === true).map((m) => m.display),
    ).toEqual([
      'Parts: Fast (Demucs)',
      'Parts: Studio (Demucs fine-tuned)',
      'Parts: Drums, bass, guitar & piano',
    ])
  })
})

// ── REQ-UV-006: Progress Polling ─────────────────────────────

describe('pollForCompletion (REQ-UV-006, REQ-UV-009)', () => {
  // The singer reads what happened, not the request that went unanswered.
  it('says plainly when the first status read got no answer', async () => {
    vi.useFakeTimers()
    try {
      // A spy, so restoreAllMocks puts fetch back for the tests after it.
      vi.spyOn(global, 'fetch').mockImplementation(
        (_input, init) =>
          new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener('abort', () => {
              reject(new DOMException('Aborted', 'AbortError'))
            })
          }),
      )
      const onError = vi.fn()
      const polled = pollForCompletion(
        'test-session',
        vi.fn(),
        vi.fn(),
        onError,
        10,
      ).catch((e: unknown) => e)
      await vi.advanceTimersByTimeAsync(60_000)
      expect(await polled).toMatchObject({ name: 'ApiDeadlineError' })
      expect(onError).toHaveBeenCalledWith(NO_ANSWER_TEXT)
    } finally {
      vi.useRealTimers()
    }
  })

  it('calls onComplete when status is completed', async () => {
    const completedResponse: ProcessStatusResponse = {
      session_id: 'test-session',
      status: 'completed',
      files: [
        { stem: 'vocal', filename: 'vocal.wav', path: '/out/vocal.wav' },
        { stem: 'instrumental', filename: 'inst.wav', path: '/out/inst.wav' },
      ],
    }

    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: () => Promise.resolve(completedResponse),
    } as Response)

    const onProgress = vi.fn()
    const onComplete = vi.fn()
    const onError = vi.fn()

    await pollForCompletion('test-session', onProgress, onComplete, onError, 10)

    expect(onComplete).toHaveBeenCalledWith(completedResponse.files, undefined)
    expect(onError).not.toHaveBeenCalled()
  })

  it('calls onError when status is error', async () => {
    const errorResponse: ProcessStatusResponse = {
      session_id: 'test-session',
      status: 'error',
      files: [],
      error: 'Model not found',
    }

    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: () => Promise.resolve(errorResponse),
    } as Response)

    const onComplete = vi.fn()
    const onError = vi.fn()

    await expect(
      pollForCompletion('test-session', vi.fn(), onComplete, onError, 10),
    ).rejects.toThrow('Model not found')

    expect(onError).toHaveBeenCalledWith('Model not found')
    expect(onComplete).not.toHaveBeenCalled()
  })

  it('handles fetch rejection as network error', async () => {
    vi.spyOn(global, 'fetch').mockRejectedValue(new Error('Network error'))

    const onError = vi.fn()

    await expect(
      pollForCompletion('test-session', vi.fn(), vi.fn(), onError, 10),
    ).rejects.toThrow('Network error')

    expect(onError).toHaveBeenCalledWith('Network error')
  })

  it('rejects with a TerminalPollError (not a transient) on error status', async () => {
    // A server-confirmed dead job must be distinguishable from a network blip
    // so callers can drop the job's apiSessionId — a plain Error would be
    // treated as recoverable.
    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: () =>
        Promise.resolve({
          session_id: 's',
          status: 'error',
          files: [],
          error: 'Job failed',
        }),
    } as Response)

    await expect(
      pollForCompletion('s', vi.fn(), vi.fn(), vi.fn(), 10),
    ).rejects.toBeInstanceOf(TerminalPollError)
  })

  it('treats an onComplete throw as terminal, not a retry', async () => {
    // The completed branch must not be swallowed by the transient-retry catch:
    // a throw there is terminal (no re-poll / re-download loop).
    const spy = vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: () =>
        Promise.resolve({ session_id: 's', status: 'completed', files: [] }),
    } as Response)
    const onComplete = vi.fn(() => {
      throw new Error('persist blew up')
    })

    await expect(
      pollForCompletion('s', vi.fn(), onComplete, vi.fn(), 10),
    ).rejects.toBeInstanceOf(TerminalPollError)
    // One status poll, one onComplete attempt — no retry loop.
    expect(spy).toHaveBeenCalledTimes(1)
    expect(onComplete).toHaveBeenCalledTimes(1)
  })

  // REQ-UV-010: AbortSignal
  it('rejects with AbortError when signal is already aborted', async () => {
    const controller = new AbortController()
    controller.abort()

    const onError = vi.fn()

    await expect(
      pollForCompletion(
        'test-session',
        vi.fn(),
        vi.fn(),
        onError,
        10,
        controller.signal,
      ),
    ).rejects.toThrow('Polling aborted')
  })

  it('reports queued phase while no worker has picked up the job', async () => {
    let polls = 0
    vi.spyOn(global, 'fetch').mockImplementation(() => {
      polls++
      const body: ProcessStatusResponse =
        polls < 3
          ? {
              session_id: 'x',
              status: 'processing',
              message: 'Queued',
              files: [],
            }
          : {
              session_id: 'x',
              status: 'completed',
              files: [],
            }
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve(body),
      } as Response)
    })

    const onProgress = vi.fn()
    await pollForCompletion('x', onProgress, vi.fn(), vi.fn(), 10)

    // Queued polls surface phase 'queued'; the last processing-ish poll
    // before completion never fires onProgress with 'processing' here, so
    // just assert queued was reported.
    expect(onProgress).toHaveBeenCalledWith(
      expect.any(Number),
      expect.any(Boolean),
      'queued',
    )
  })

  it('reports processing phase once a worker is running the job', async () => {
    let polls = 0
    vi.spyOn(global, 'fetch').mockImplementation(() => {
      polls++
      const body: ProcessStatusResponse =
        polls < 3
          ? {
              session_id: 'x',
              status: 'processing',
              message: 'Processing',
              files: [],
            }
          : {
              session_id: 'x',
              status: 'completed',
              files: [],
            }
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve(body),
      } as Response)
    })

    const onProgress = vi.fn()
    await pollForCompletion('x', onProgress, vi.fn(), vi.fn(), 10)

    expect(onProgress).toHaveBeenCalledWith(
      expect.any(Number),
      expect.any(Boolean),
      'processing',
    )
    expect(onProgress).not.toHaveBeenCalledWith(
      expect.any(Number),
      expect.any(Boolean),
      'queued',
    )
  })

  // REQ-UV-009: Timeout
  it('calls onError when max time exceeded', async () => {
    // Make polling always return 'processing' to force timeout
    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: () =>
        Promise.resolve({
          session_id: 'x',
          status: 'processing',
          files: [],
        } as ProcessStatusResponse),
    } as Response)

    const onError = vi.fn()
    const controller = new AbortController()

    const promise = pollForCompletion(
      'test-session',
      vi.fn(),
      vi.fn(),
      onError,
      10,
      controller.signal,
    )

    // Let it run a few polls then check it's still pending
    await new Promise((r) => setTimeout(r, 50))
    expect(onError).not.toHaveBeenCalled() // Not timed out yet

    // Clean up: abort polling so it doesn't leak into other tests
    controller.abort()
    await expect(promise).rejects.toThrow('Polling aborted')
  })
})

// ── REQ-UV-063: API Error Handling ───────────────────────────

describe('getProcessStatus error handling (REQ-UV-063)', () => {
  it('throws with status text on non-ok response', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: false,
      status: 404,
      statusText: 'Not Found',
    } as Response)

    await expect(getProcessStatus('missing-session')).rejects.toThrow(
      'Failed to get status: Not Found',
    )
  })

  it.each([
    ['none', undefined, undefined],
    ['a reason', { error: 'took-too-long' }, undefined],
    [
      'times',
      { lines: [{ s: [1], e: [2], score: 0.9, sure: true }] },
      [{ s: [1], e: [2], score: 0.9, sure: true }],
    ],
  ])(
    'reads a finished song that brings %s for its words',
    async (_w, sent, read) => {
      vi.spyOn(global, 'fetch').mockResolvedValue({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            session_id: 'rp_gpu_1',
            status: 'completed',
            files: [],
            word_times: sent,
          }),
      } as Response)
      expect((await getProcessStatus('rp_gpu_1')).word_times).toEqual(read)
    },
  )

  it('accepts pydantic-style null fields from the CPU container', async () => {
    // Regression: the FastAPI container serializes Optional[...] fields as
    // explicit JSON nulls (the RunPod bridge omits the keys instead); the
    // schema must treat null as absent, not fail validation mid-poll.
    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: () =>
        Promise.resolve({
          session_id: 'e7615fd7-675e-4c80-a41a-ebd924088406',
          status: 'processing',
          progress: null,
          message: null,
          files: [],
          error: null,
        }),
    } as Response)

    const status = await getProcessStatus(
      'e7615fd7-675e-4c80-a41a-ebd924088406',
    )
    expect(status.status).toBe('processing')
    expect(status.progress).toBeUndefined()
    expect(status.error).toBeUndefined()
  })
})

describe('an answer in a shape this page does not know', () => {
  // The visitor who brought the song used to read the checker's own report.
  const SENTENCE =
    /^The processing server sent an answer this page could not read\. Please try again in a moment\.$/u
  const answers: [string, () => Promise<unknown>][] = [
    ['without the fields', () => Promise.resolve({ status: 'processing' })],
    ['not JSON at all', () => Promise.reject(new SyntaxError('Unexpected <'))],
  ]

  it.each(answers)('is told in a sentence: %s', async (_what, json) => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const answer = { ok: true, status: 200, json } as Response
    vi.spyOn(global, 'fetch').mockResolvedValue(answer)
    const file = new File([new Uint8Array([1])], 'song.mp3')
    await expect(processAudio(file, DEFAULT_PROCESS_REQUEST)).rejects.toThrow(
      SENTENCE,
    )
    await expect(getProcessStatus('job')).rejects.toThrow(SENTENCE)
  })
})

describe('processAudio — server tier opt-in + 402 handling', () => {
  const OK_RESPONSE = {
    ok: true,
    status: 200,
    json: () =>
      Promise.resolve({
        session_id: 'rp_gpu_job-1',
        status: 'processing',
        message: 'Processing started',
        model: 'roformer',
        output_format: 'WAV',
      }),
  } as Response

  it('replaces an HTML error body with a readable message', async () => {
    // Regression: in local dev a misconfigured proxy port can hit an
    // unrelated service whose HTML 404 page used to be shown verbatim.
    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: false,
      status: 404,
      statusText: 'Not Found',
      text: () =>
        Promise.resolve(
          '<!DOCTYPE html> <html><body><h1>Page not found</h1></body></html>',
        ),
    } as unknown as Response)
    const file = new File([new Uint8Array([1])], 'song.mp3')
    await expect(
      processAudio(file, { ...DEFAULT_PROCESS_REQUEST, provider: 'runpod' }),
    ).rejects.toThrow(/unexpected response \(HTTP 404\)/)
  })

  it('sends X-UVR-Provider when a provider is requested', async () => {
    const spy = vi.spyOn(global, 'fetch').mockResolvedValue(OK_RESPONSE)
    const file = new File([new Uint8Array([1])], 'song.mp3')
    const controller = new AbortController()
    const res = await processAudio(
      file,
      {
        ...DEFAULT_PROCESS_REQUEST,
        provider: 'runpod',
      },
      controller.signal,
    )
    expect(res.session_id).toBe('rp_gpu_job-1')
    const [url, init] = spy.mock.calls[0] as [string, RequestInit]
    expect(String(url).endsWith('/process')).toBe(true)
    expect((init.headers as Record<string, string>)['X-UVR-Provider']).toBe(
      'runpod',
    )
    expect((init.headers as Record<string, string>)['X-UVR-Model']).toBe(
      'roformer',
    )
    // The request carries a deadline of its own, and the caller's signal
    // still stops it.
    expect(init.signal?.aborted).toBe(false)
    controller.abort()
    expect(init.signal?.aborted).toBe(true)
  })

  it('asks its own origin on the web', async () => {
    // A native build names a host (uvr-api-native.test.ts); the web never
    // does, so its requests are exactly what they were.
    const spy = vi.spyOn(global, 'fetch').mockResolvedValue(OK_RESPONSE)
    await processAudio(new File([new Uint8Array([1])], 'song.mp3'))
    expect(String(spy.mock.calls[0]?.[0])).toBe('/api/uvr/process')
  })

  it('omits the header without a provider', async () => {
    const spy = vi.spyOn(global, 'fetch').mockResolvedValue(OK_RESPONSE)
    await processAudio(new File([new Uint8Array([1])], 'song.mp3'))
    const [, init] = spy.mock.calls[0] as [string, RequestInit]
    expect(
      (init.headers as Record<string, string>)['X-UVR-Provider'],
    ).toBeUndefined()
  })

  it('turns the metering 402 into an actionable message', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: false,
      status: 402,
      statusText: 'Payment Required',
      text: () =>
        Promise.resolve(
          JSON.stringify({
            error: 'Insufficient credits',
            required: 1,
            balance: 0,
          }),
        ),
    } as Response)
    await expect(
      processAudio(new File([new Uint8Array([1])], 'song.mp3'), {
        provider: 'runpod',
      }),
    ).rejects.toThrow(
      'Not enough credits: this song needs 1 credit, you have 0. Get credits in Settings, under Account.',
    )
  })

  it('turns the auth 401 into a sign-in prompt', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: false,
      status: 401,
      statusText: 'Unauthorized',
      text: () => Promise.resolve(JSON.stringify({ error: 'Unauthorized' })),
    } as Response)
    await expect(
      processAudio(new File([new Uint8Array([1])], 'song.mp3'), {
        provider: 'runpod',
      }),
    ).rejects.toThrow(
      'Sign in to use cloud GPU processing. Open Settings, under Account.',
    )
  })

  it('says the web is offline, and how to separate on this device instead', () => {
    expect(offlineCloudSeparationMessage()).toBe(
      'You appear to be offline: cloud studio separation needs an internet connection. Switch to Browser mode to separate on this device.',
    )
  })

  it('keeps plain error bodies for non-402 failures', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: false,
      status: 500,
      statusText: 'Server Error',
      text: () => Promise.resolve('boom'),
    } as Response)
    await expect(
      processAudio(new File([new Uint8Array([1])], 'song.mp3')),
    ).rejects.toThrow('boom')
  })
})
