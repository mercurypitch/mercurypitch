// ============================================================
// Practice mails — the five opted-in practice updates
// ============================================================
//
// Shares the layout, palette, typography, and dark-mode rules in
// email-layout.ts and email.ts. Pure renderers stay network-free so tests
// and preview scripts can inspect every variant directly.

import type { RenderedEmail, ResendConfig, ResendResult } from './email'
import { ABOUT_URL, escapeHtml, REPO_URL, resendPost, senderLine, } from './email'
import type { MailOrigins } from './email-layout'
import { button, DISPLAY, documentHtml, eyebrow, heroRow, introRow, MAIL_ART, panelRow, SANS, url, W, } from './email-layout'
import type { BestSession, PracticeMailContent } from './practice-mail-plan'

export interface PracticeMailBase extends MailOrigins {
  /** The account's own stop link. */
  unsubscribeUrl: string
}

/** What the plan decided, and what every mail needs around it. */
export type PracticeMailSpec = PracticeMailBase & PracticeMailContent

type SpecOf<K extends PracticeMailContent['kind']> = PracticeMailBase &
  Extract<PracticeMailContent, { kind: K }>

const FOOTER_REASON =
  'You get this because you turned on practice mails on your MercuryPitch account.'

function plural(count: number, singular: string, pluralWord: string): string {
  return `${count} ${count === 1 ? singular : pluralWord}`
}

function buttonRow(label: string, href: string): string {
  return `<tr><td style="padding:2px 36px 26px;">${button(escapeHtml(label), href)}</td></tr>`
}

function stopLinkHtml(unsubscribeUrl: string): string {
  return `<a href="${escapeHtml(unsubscribeUrl)}" style="color:${W.blue}; text-decoration:underline; font-weight:700;">Stop practice mails</a>`
}

function practiceFooterText(
  origins: MailOrigins,
  unsubscribeUrl: string,
): string[] {
  return [
    'MercuryPitch · Learn to sing and play.',
    `${ABOUT_URL} · ${REPO_URL}`,
    ...(origins.sender === undefined ? [] : [senderLine(origins.sender)]),
    FOOTER_REASON,
    `Stop practice mails: ${unsubscribeUrl}`,
  ]
}

function renderDocument(
  origins: PracticeMailBase,
  subject: string,
  preheader: string,
  rows: string[],
  plainBody: string[],
): RenderedEmail {
  const html = documentHtml(
    subject,
    preheader,
    origins,
    rows,
    FOOTER_REASON,
    stopLinkHtml(origins.unsubscribeUrl),
  )
  const text = [
    ...plainBody,
    '',
    ...practiceFooterText(origins, origins.unsubscribeUrl),
  ].join('\n')
  return { subject, html, text }
}

function bestPanel(
  label: string,
  best: BestSession,
  extraLine?: string,
): string {
  const extra =
    extraLine === undefined
      ? ''
      : `<div style="margin-top:4px;font:13px/1.5 ${SANS};color:${W.muted};">${escapeHtml(extraLine)}</div>`
  return panelRow(
    `${eyebrow(label, W.violet)}` +
      `<div style="font:700 34px/1.1 ${DISPLAY};color:${W.teal};">${best.percent}%</div>` +
      `<div style="margin-top:4px;font:14px/1.45 ${SANS};color:${W.muted};">of the notes hit</div>` +
      `<div style="margin-top:12px;padding-top:11px;border-top:1px solid ${W.panelLine};font:600 15px/1.45 ${SANS};color:${W.text};">${escapeHtml(best.name)}</div>${
        extra
      }`,
    16,
  )
}

/** Day 7: what the first week held. */
function firstWeekMail(spec: SpecOf<'day7'>): RenderedEmail {
  const daysLabel = plural(spec.days, 'day', 'days')
  const sessionsLabel = plural(spec.sessions, 'session', 'sessions')
  const subject = `Your first week: ${daysLabel} of singing`
  const { best } = spec
  const preheader =
    best !== null
      ? `${sessionsLabel} on ${daysLabel}. Best: ${best.name}, ${best.percent}% of the notes hit.`
      : `${sessionsLabel} on ${daysLabel} in your first week.`
  const ctaUrl = `${spec.appOrigin}/#/progress`
  const rows: string[] = [
    heroRow(MAIL_ART.firstNote, spec, {
      path: '/#/progress',
      label: 'See your sessions',
    }),
    introRow({
      eyebrow: 'Your first week',
      headline: `${daysLabel} of singing.`,
      body: `${sessionsLabel}.`,
    }),
  ]
  if (best !== null) {
    rows.push(bestPanel('Your best session', best))
  }
  rows.push(buttonRow('See your sessions', url(spec.appOrigin, '/#/progress')))
  const plainSummary =
    best !== null
      ? `${sessionsLabel} on ${daysLabel}. Your best one was ${best.name}, with ${best.percent}% of the notes hit.`
      : `${sessionsLabel} on ${daysLabel}.`
  return renderDocument(spec, subject, preheader, rows, [
    `Your first week: ${daysLabel} of singing.`,
    '',
    plainSummary,
    '',
    `See your sessions: ${ctaUrl}`,
  ])
}

/** A Monday: what the week before held. */
function lastWeekMail(spec: SpecOf<'weekly_practice'>): RenderedEmail {
  const daysLabel = plural(spec.days, 'day', 'days')
  const sessionsLabel = plural(spec.sessions, 'session', 'sessions')
  const subject = `Last week: ${daysLabel}, ${sessionsLabel}`
  const { best } = spec
  const prev = best === null ? null : spec.prevBestPercent
  const preheader =
    best !== null
      ? `Best session: ${best.name}, ${best.percent}% of the notes hit.${prev !== null ? ` Week before: ${prev}%.` : ''}`
      : `${daysLabel}, ${sessionsLabel} last week.`
  const ctaUrl = `${spec.appOrigin}/#/home`
  const rows: string[] = [
    heroRow(MAIL_ART.constellation, spec, {
      path: '/#/home',
      label: 'Practice today',
    }),
    introRow({
      eyebrow: 'Last week',
      headline: `${daysLabel}, ${sessionsLabel}.`,
      body: '',
    }),
  ]
  if (best !== null) {
    rows.push(
      bestPanel(
        'Best session',
        best,
        prev !== null ? `Your best the week before was ${prev}%.` : undefined,
      ),
    )
  }
  rows.push(buttonRow('Practice today', url(spec.appOrigin, '/#/home')))
  const plainLines = [`Last week: ${daysLabel}, ${sessionsLabel}.`, '']
  if (best !== null) {
    const prior =
      prev !== null ? ` Your best the week before was ${prev}%.` : ''
    plainLines.push(
      `Best session: ${best.name}, ${best.percent}% of the notes hit.${prior}`,
      '',
    )
  }
  plainLines.push(`Practice today: ${ctaUrl}`)
  return renderDocument(spec, subject, preheader, rows, plainLines)
}

/** Pure renderer for any of the five practice mails. */
export function renderPracticeMail(spec: PracticeMailSpec): RenderedEmail {
  switch (spec.kind) {
    case 'day2': {
      const subject = 'Sing one verse, see what you hit'
      const preheader =
        'Pick an example song in Karaoke Night. Merc counts you in and shows what percent was in tune.'
      const ctaUrl = `${spec.appOrigin}/karaoke`
      const body =
        'Pick an example song in Karaoke Night. Merc counts you in, listens to the first verse and shows what percent of it was in tune. Headphones help.'
      return renderDocument(
        spec,
        subject,
        preheader,
        [
          heroRow(MAIL_ART.karaokeNight, spec, {
            path: '/karaoke',
            label: 'Open Karaoke Night',
          }),
          introRow(
            {
              eyebrow: 'Karaoke Night',
              headline: 'Sing one verse, see what you hit.',
              body,
            },
            button('Open Karaoke Night', url(spec.appOrigin, '/karaoke')),
            28,
          ),
        ],
        [
          'Sing one verse, see what you hit.',
          '',
          body,
          '',
          `Open Karaoke Night: ${ctaUrl}`,
        ],
      )
    }

    case 'day7':
      return firstWeekMail(spec)

    case 'weekly_practice':
      return lastWeekMail(spec)

    case 'weekly_challenge': {
      const title = spec.challengeTitle.trim()
      const description = spec.challengeDescription.trim()
      const subject = `This week's challenge: ${title}`
      const preheader = description
      const ctaUrl = `${spec.appOrigin}/#/home`
      const optInNote =
        'Sing it for practice, or opt in to put your best try on the board.'
      return renderDocument(
        spec,
        subject,
        preheader,
        [
          introRow({
            eyebrow: 'Legend Attempt',
            headline: title,
            body: '',
          }),
          panelRow(
            `${eyebrow("This week's line", W.violet)}` +
              `<p style="margin:0;font:16px/1.6 ${SANS};color:${W.soft};">${escapeHtml(description)}</p>` +
              `<p style="margin:12px 0 0;padding-top:11px;border-top:1px solid ${W.panelLine};font:13.5px/1.55 ${SANS};color:${W.muted};">${optInNote}</p>`,
            16,
          ),
          buttonRow('Sing it', url(spec.appOrigin, '/#/home')),
        ],
        [subject, '', `${description} ${optInNote}`, '', `Sing it: ${ctaUrl}`],
      )
    }

    case 'paused': {
      const subject = "We'll stop writing for now"
      const preheader =
        'This is the last practice mail until you sing again. Your saved sessions stay in your account.'
      const body =
        'This is the last practice mail until you sing again. Your saved sessions, what you hit on each one, and your song list stay in your account.'
      const ctaUrl = `${spec.appOrigin}/#/home`
      return renderDocument(
        spec,
        subject,
        preheader,
        [
          introRow(
            {
              eyebrow: 'Practice mails paused',
              headline: "We'll stop writing for now.",
              body,
            },
            button('Open MercuryPitch', url(spec.appOrigin, '/#/home')),
            28,
          ),
        ],
        [
          "We'll stop writing for now.",
          '',
          body,
          '',
          `Open MercuryPitch: ${ctaUrl}`,
        ],
      )
    }
  }
}

/** One mail nobody answers for must not hold up everybody after it. */
const ANSWER_WITHIN_MS = 20_000

/** Post one practice mail, with the headers a mail program's own stop button
 *  needs (RFC 8058). */
export function sendPracticeMail(
  cfg: ResendConfig,
  to: string,
  mail: RenderedEmail,
  unsubscribeUrl: string,
  idempotencyKey: string,
): Promise<ResendResult> {
  return resendPost(cfg, to, mail, {
    headers: {
      'List-Unsubscribe': `<${unsubscribeUrl}>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    },
    idempotencyKey,
    answerWithinMs: ANSWER_WITHIN_MS,
  })
}
