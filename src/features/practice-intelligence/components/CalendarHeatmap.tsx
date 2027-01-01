// ============================================================
// CalendarHeatmap — Practice frequency heatmap (like GitHub)
// ============================================================

import type { Component } from 'solid-js'
import { createMemo, For } from 'solid-js'
import piStyles from '@/features/practice-intelligence/components/PracticeIntelligence.module.css'
import { localDayKey, usePracticeActivity, } from '@/features/practice-intelligence/practice-activity'
import { formatDate } from '@/lib/i18n/format'
import { appLocale } from '@/lib/i18n/locale'
import { PRACTICE_ACTIVITY } from '../practice-activity.messages'

interface CalendarHeatmapProps {
  weeks?: number
}

interface DayCell {
  date: string // "YYYY-MM-DD"
  count: number
  level: 0 | 1 | 2 | 3 | 4 // 0=no practice, 4=most
}

function dayLevel(count: number, maxCount: number): DayCell['level'] {
  if (count === 0) return 0
  if (maxCount <= 1) return 2
  const ratio = count / maxCount
  if (ratio <= 0.25) return 1
  if (ratio <= 0.5) return 2
  if (ratio <= 0.75) return 3
  return 4
}

/** The rows that have a day's name beside them, Sunday's being 0. */
const NAMED_ROWS = [1, 3, 5]

/** A row's weekday, "Mon" for row 1, or nothing where the row has no name. */
const rowName = (row: number): string =>
  NAMED_ROWS.includes(row)
    ? // The fourth of January 2026 was a Sunday.
      formatDate(new Date(2026, 0, 4 + row), { weekday: 'short' })
    : ''

/** A square's day. English says it the way the day is stored. */
const dayName = (date: string): string =>
  appLocale() === 'en'
    ? date
    : formatDate(new Date(`${date}T00:00:00`), { dateStyle: 'medium' })

export const CalendarHeatmap: Component<CalendarHeatmapProps> = (props) => {
  const weeks = () => props.weeks ?? 12
  // Session mode's local history counted only session mode. Exercises and
  // challenges are practice too; the records table has all four.
  const activity = usePracticeActivity()

  const grid = createMemo(() => {
    const countByDay = new Map<string, number>()
    for (const [date, day] of activity()) countByDay.set(date, day.count)

    const maxCount = Math.max(1, ...countByDay.values())

    // Build last N weeks starting from today
    const cells: DayCell[] = []
    const now = new Date()
    const todayDay = now.getDay()
    // Go back to start of grid: current day + (weeks-1) weeks back + offset to Sunday
    const daysBack = (weeks() - 1) * 7 + todayDay
    const startDate = new Date(now)
    startDate.setDate(startDate.getDate() - daysBack)

    for (let i = 0; i < weeks() * 7; i++) {
      const d = new Date(startDate)
      d.setDate(d.getDate() + i)
      const dateStr = localDayKey(d.toISOString())
      const count = countByDay.get(dateStr) ?? 0
      cells.push({
        date: dateStr,
        count,
        level: dayLevel(count, maxCount),
      })
    }

    return cells
  })

  const rows = [0, 1, 2, 3, 4, 5, 6]
  const cellSize = 12
  const gap = 2

  const LEVEL_COLORS: Record<DayCell['level'], string> = {
    0: 'var(--bg-tertiary, #1e1e2e)',
    1: 'rgba(99, 102, 241, 0.15)',
    2: 'rgba(99, 102, 241, 0.35)',
    3: 'rgba(99, 102, 241, 0.6)',
    4: 'rgba(99, 102, 241, 0.9)',
  }

  // Group cells into weeks
  const weekChunks = createMemo(() => {
    const chunks: DayCell[][] = []
    const cells = grid()
    for (let i = 0; i < cells.length; i += 7) {
      chunks.push(cells.slice(i, i + 7))
    }
    return chunks
  })

  const svgWidth = () => weeks() * (cellSize + gap) + 28
  const svgHeight = () => 7 * (cellSize + gap) + 4

  return (
    <svg
      width={svgWidth()}
      height={svgHeight()}
      viewBox={`0 0 ${svgWidth()} ${svgHeight()}`}
      class={piStyles.calendarHeatmap}
      aria-label={PRACTICE_ACTIVITY.heatmap}
      role="img"
    >
      {/* Day labels */}
      <For each={rows}>
        {(row) => (
          <text
            x={0}
            y={row * (cellSize + gap) + cellSize - 1}
            font-size="8"
            fill="var(--text-secondary, #888)"
          >
            {rowName(row)}
          </text>
        )}
      </For>

      {/* Cells */}
      <For each={weekChunks()}>
        {(week, wi) =>
          week.map((cell, di) => (
            <rect
              x={wi() * (cellSize + gap) + 24}
              y={di * (cellSize + gap)}
              width={cellSize}
              height={cellSize}
              rx={2}
              fill={LEVEL_COLORS[cell.level]}
            >
              <title>
                {PRACTICE_ACTIVITY.heatmapDay(cell.count, {
                  date: dayName(cell.date),
                })}
              </title>
            </rect>
          ))
        }
      </For>
    </svg>
  )
}
