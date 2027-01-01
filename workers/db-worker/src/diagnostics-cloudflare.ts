// ============================================================
// Diagnostics Cloudflare checks — account audit logs and D1 volume telemetry
// ============================================================
//
// Evaluates optional read-only Cloudflare API checks for the periodic
// operational diagnostics sweep: sensitive D1 account audit log actions
// (ignoring ephemeral PR previews and annotating events near backup creation)
// and UTC daily D1 rowsRead / rowsWritten totals via Cloudflare GraphQL Analytics.

import type { Env } from './auth'
import { maskAddresses } from './email'

const CF_API_TIMEOUT_MS = 8_000
const AUDIT_PAGE_LIMIT = 100
const NEAR_BACKUP_CREATE_WINDOW_MS = 10 * 60_000
const MAX_AUDIT_ALERT_KEYS_PER_SWEEP = 3

/** Default UTC daily D1 rowsRead warning threshold (sums d1AnalyticsAdaptiveGroups over date_geq..date_leq). */
const DEFAULT_D1_ROWS_READ_WARN = 5_000_000

const PREVIEW_D1_RESOURCE_RE = /mercurypitch-db-preview/i
const BACKUP_D1_RESOURCE_RE = /mercurypitch-db-backup/i
const SENSITIVE_D1_ACTION_RE =
  /export|restore|timetravel|time_travel|delete|drop|destroy/i
const CREATE_D1_ACTION_RE = /\bcreate\b/i

export type DiagnosticCheckStatus = 'ok' | 'issue' | 'skipped' | 'error'

export interface DiagnosticCheckResult {
  name: string
  status: DiagnosticCheckStatus
  count: number
  /** Only high-signal internal/operator conditions may email the owner. */
  notifyOwner: boolean
  detail?: string
  /** An error that doesn't pass by itself: the read token was turned down. */
  refused?: boolean
  metrics?: Record<string, number>
}

export interface AlertCandidate {
  name: string
  count: number
  detail?: string
  refused?: boolean
}

export interface AuditLogCheckOutput {
  check: DiagnosticCheckResult
  alertCandidates: AlertCandidate[]
}

interface CfAuditLogEntry {
  id?: unknown
  when?: unknown
  action?: { type?: unknown; info?: unknown }
  resource?: { type?: unknown; id?: unknown; name?: unknown }
  metadata?: Record<string, unknown>
  newValue?: unknown
  oldValue?: unknown
  newValueJson?: unknown
  oldValueJson?: unknown
}

function auditEntryTextCandidates(entry: CfAuditLogEntry): string[] {
  const raw: unknown[] = [
    entry.resource?.name,
    entry.resource?.id,
    entry.action?.info,
    entry.metadata?.database_name,
    entry.metadata?.name,
    entry.metadata?.resource_name,
    entry.newValue,
    entry.oldValue,
    entry.newValueJson,
    entry.oldValueJson,
  ]
  const out: string[] = []
  for (const candidate of raw) {
    if (typeof candidate === 'string' && candidate !== '') {
      out.push(candidate)
    } else if (candidate !== null && typeof candidate === 'object') {
      out.push(JSON.stringify(candidate))
    }
  }
  return out
}

function isPreviewResource(entry: CfAuditLogEntry): boolean {
  return auditEntryTextCandidates(entry).some((text) =>
    PREVIEW_D1_RESOURCE_RE.test(text),
  )
}

function parseEntryTimeMs(entry: CfAuditLogEntry): number {
  return typeof entry.when === 'string' ? Date.parse(entry.when) : Number.NaN
}

function isBackupCreateEntry(entry: CfAuditLogEntry): boolean {
  const actionType = String(entry.action?.type ?? '').toLowerCase()
  const actionInfo = String(entry.action?.info ?? '').toLowerCase()
  const resourceType = String(entry.resource?.type ?? '').toLowerCase()
  const isD1 = resourceType.includes('d1') || actionType.includes('d1')
  const isCreate =
    CREATE_D1_ACTION_RE.test(actionType) || CREATE_D1_ACTION_RE.test(actionInfo)
  if (!isD1 || !isCreate) return false
  return auditEntryTextCandidates(entry).some((text) =>
    BACKUP_D1_RESOURCE_RE.test(text),
  )
}

function collectBackupCreateTimestamps(
  entries: readonly CfAuditLogEntry[],
): number[] {
  const times: number[] = []
  for (const entry of entries) {
    if (!isBackupCreateEntry(entry)) continue
    const whenMs = parseEntryTimeMs(entry)
    if (Number.isFinite(whenMs)) times.push(whenMs)
  }
  return times
}

function isNearBackupCreate(
  entry: CfAuditLogEntry,
  backupCreateTimesMs: readonly number[],
): boolean {
  if (backupCreateTimesMs.length === 0) return false
  const entryMs = parseEntryTimeMs(entry)
  if (!Number.isFinite(entryMs)) return false
  return backupCreateTimesMs.some(
    (createMs) => Math.abs(entryMs - createMs) <= NEAR_BACKUP_CREATE_WINDOW_MS,
  )
}

function auditEntryAlertKey(
  entry: CfAuditLogEntry,
  actionLabel: string,
): string {
  const rawId = typeof entry.id === 'string' ? entry.id.trim() : ''
  if (rawId !== '') {
    return `audit_log_sensitive_actions:${rawId.slice(0, 128)}`
  }
  const resId =
    typeof entry.resource?.id === 'string' ? entry.resource.id.trim() : ''
  const resName =
    typeof entry.resource?.name === 'string' ? entry.resource.name.trim() : ''
  const when = typeof entry.when === 'string' ? entry.when.trim() : ''
  const fingerprint = `${actionLabel}:${resId || resName || 'd1'}:${when || 'unknown'}`
  return `audit_log_sensitive_actions:${fingerprint.slice(0, 128)}`
}

interface FlaggedAuditAction {
  rawLabel: string
  displayLabel: string
}

function classifyFlaggedAuditAction(
  entry: CfAuditLogEntry,
  backupCreateTimesMs: readonly number[],
): FlaggedAuditAction | null {
  const actionType = String(entry.action?.type ?? '').toLowerCase()
  const actionInfo = String(entry.action?.info ?? '').toLowerCase()
  const resourceType = String(entry.resource?.type ?? '').toLowerCase()
  const isD1 = resourceType.includes('d1') || actionType.includes('d1')
  const isSensitive =
    SENSITIVE_D1_ACTION_RE.test(actionType) ||
    SENSITIVE_D1_ACTION_RE.test(actionInfo)
  if (!isD1 || !isSensitive) return null
  if (isPreviewResource(entry)) return null

  const rawLabel = actionType || actionInfo
  const displayLabel = isNearBackupCreate(entry, backupCreateTimesMs)
    ? `${rawLabel} [near backup create]`
    : rawLabel
  return { rawLabel, displayLabel }
}

function summarizeAuditEntries(
  entries: readonly CfAuditLogEntry[],
): AuditLogCheckOutput {
  const backupCreateTimesMs = collectBackupCreateTimestamps(entries)
  const matchedActions = new Set<string>()
  const seenAlertKeys = new Set<string>()
  const pendingAlerts: Array<{ name: string; displayLabel: string }> = []
  let matchedCount = 0

  for (const entry of entries) {
    const flagged = classifyFlaggedAuditAction(entry, backupCreateTimesMs)
    if (flagged === null) continue
    matchedCount += 1
    matchedActions.add(flagged.displayLabel)
    const alertKey = auditEntryAlertKey(entry, flagged.rawLabel)
    if (
      !seenAlertKeys.has(alertKey) &&
      pendingAlerts.length < MAX_AUDIT_ALERT_KEYS_PER_SWEEP
    ) {
      seenAlertKeys.add(alertKey)
      pendingAlerts.push({ name: alertKey, displayLabel: flagged.displayLabel })
    }
  }

  const pageFull = entries.length >= AUDIT_PAGE_LIMIT
  const pageFullNote = pageFull ? ` (page full: ${entries.length} entries)` : ''
  const totalNote = `${matchedCount} sensitive D1 audit ${matchedCount === 1 ? 'action' : 'actions'} in sweep`
  const alertCandidates: AlertCandidate[] = pendingAlerts.map((item) => ({
    name: item.name,
    count: 1,
    detail: `D1 audit action: ${maskAddresses(item.displayLabel)} (${totalNote}${pageFullNote})`,
  }))

  const detail =
    matchedCount > 0
      ? `${totalNote}: ${[...matchedActions].sort().join(', ')}${pageFullNote}`
      : pageFull
        ? `${totalNote}${pageFullNote}`
        : undefined

  return {
    check: {
      name: 'audit_log_sensitive_actions',
      notifyOwner: true,
      status: matchedCount > 0 ? 'issue' : 'ok',
      count: matchedCount,
      ...(detail !== undefined ? { detail } : {}),
    },
    alertCandidates,
  }
}

/** Whether Cloudflare turned the read token down, by the status it sent. */
const isRefusal = (status: number): boolean => status === 401 || status === 403

function auditLogCheckResult(
  status: DiagnosticCheckStatus,
  detail: string,
  refused = false,
): AuditLogCheckOutput {
  return {
    check: {
      name: 'audit_log_sensitive_actions',
      notifyOwner: true,
      status,
      count: 0,
      detail,
      ...(refused ? { refused } : {}),
    },
    alertCandidates: [],
  }
}

/** Poll Cloudflare Account Audit Logs for sensitive D1 actions since `sinceIso`. */
export async function checkCloudflareAuditLogs(
  env: Env,
  sinceIso: string,
): Promise<AuditLogCheckOutput> {
  const token = env.CF_DIAGNOSTICS_READ_TOKEN?.trim() ?? ''
  const accountId = env.CF_ACCOUNT_ID?.trim() ?? ''
  if (token === '' || accountId === '') {
    return auditLogCheckResult(
      'skipped',
      'Cloudflare audit log credentials unset',
    )
  }

  const endpoint =
    `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}` +
    `/audit_logs?since=${encodeURIComponent(sinceIso)}&per_page=${AUDIT_PAGE_LIMIT}`
  try {
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(CF_API_TIMEOUT_MS),
    })
    if (!response.ok) {
      return auditLogCheckResult(
        'error',
        `Cloudflare audit logs API returned ${response.status}`,
        isRefusal(response.status),
      )
    }
    const payload = (await response.json()) as {
      success?: boolean
      result?: CfAuditLogEntry[]
    }
    if (payload.success === false) {
      return auditLogCheckResult(
        'error',
        'Cloudflare audit logs API returned success=false',
      )
    }
    const entries = Array.isArray(payload.result) ? payload.result : []
    return summarizeAuditEntries(entries)
  } catch (error) {
    return auditLogCheckResult('error', maskAddresses(String(error)))
  }
}

const D1_VOLUME_GRAPHQL = `query D1DiagnosticsVolume($accountTag: String!, $databaseId: String!, $startDate: Date!, $endDate: Date!) {
  viewer {
    accounts(filter: { accountTag: $accountTag }) {
      d1AnalyticsAdaptiveGroups(
        limit: 1000
        filter: {
          databaseId: $databaseId
          date_geq: $startDate
          date_leq: $endDate
        }
      ) {
        sum {
          rowsRead
          rowsWritten
        }
      }
    }
  }
}`

interface D1VolumeResponse {
  errors?: Array<{ message?: string }>
  data?: {
    viewer?: {
      accounts?: Array<{
        d1AnalyticsAdaptiveGroups?: Array<{
          sum?: {
            rowsRead?: number | null
            rowsWritten?: number | null
          }
        }>
      }>
    }
  }
}

function d1RowsReadWarnThreshold(raw: string | undefined): number {
  const parsed = Number(raw)
  return Number.isFinite(parsed) && parsed > 0
    ? parsed
    : DEFAULT_D1_ROWS_READ_WARN
}

/** The day's totals, or null when Cloudflare has no numbers for it yet. */
function sumD1AnalyticsGroups(
  payload: D1VolumeResponse,
): { rowsRead: number; rowsWritten: number } | null {
  const groups =
    payload.data?.viewer?.accounts?.[0]?.d1AnalyticsAdaptiveGroups ?? []
  if (groups.length === 0) return null
  let rowsRead = 0
  let rowsWritten = 0
  for (const group of groups) {
    rowsRead += Number(group.sum?.rowsRead ?? 0)
    rowsWritten += Number(group.sum?.rowsWritten ?? 0)
  }
  return { rowsRead, rowsWritten }
}

function d1VolumeError(detail: string, refused = false): DiagnosticCheckResult {
  return {
    name: 'd1_rows_read_spike',
    notifyOwner: true,
    status: 'error',
    count: 0,
    detail,
    ...(refused ? { refused } : {}),
  }
}

/** Query Cloudflare GraphQL Analytics for the current UTC day's D1 row totals. */
export async function checkCloudflareD1Volume(
  env: Env,
  untilIso: string,
): Promise<DiagnosticCheckResult> {
  const token = env.CF_DIAGNOSTICS_READ_TOKEN?.trim() ?? ''
  const accountId = env.CF_ACCOUNT_ID?.trim() ?? ''
  const databaseId = env.CF_D1_DATABASE_ID?.trim() ?? ''
  if (token === '' || accountId === '' || databaseId === '') {
    return {
      name: 'd1_rows_read_spike',
      notifyOwner: true,
      status: 'skipped',
      count: 0,
      detail: 'Cloudflare D1 volume credentials unset',
    }
  }

  const warnThreshold = d1RowsReadWarnThreshold(
    env.DIAGNOSTICS_D1_ROWS_READ_WARN,
  )
  // Sum the current UTC day's rowsRead/rowsWritten via date_geq..date_leq.
  const utcDate = untilIso.slice(0, 10)
  try {
    const response = await fetch(
      'https://api.cloudflare.com/client/v4/graphql',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: D1_VOLUME_GRAPHQL,
          variables: {
            accountTag: accountId,
            databaseId,
            startDate: utcDate,
            endDate: utcDate,
          },
        }),
        signal: AbortSignal.timeout(CF_API_TIMEOUT_MS),
      },
    )
    if (!response.ok) {
      return d1VolumeError(
        `Cloudflare GraphQL API returned ${response.status}`,
        isRefusal(response.status),
      )
    }
    const payload = (await response.json()) as D1VolumeResponse
    if (Array.isArray(payload.errors) && payload.errors.length > 0) {
      const message =
        payload.errors[0]?.message ?? 'Cloudflare GraphQL query error'
      // GraphQL says a refusal in words, under a 200.
      return d1VolumeError(
        maskAddresses(message),
        /not authorized|authentication/i.test(message),
      )
    }

    const totals = sumD1AnalyticsGroups(payload)
    if (totals === null) {
      // The first minutes of a UTC day: not a zero, and not an error.
      return {
        name: 'd1_rows_read_spike',
        notifyOwner: true,
        status: 'skipped',
        count: 0,
        detail: `Cloudflare has no numbers for ${utcDate} yet`,
      }
    }
    const { rowsRead, rowsWritten } = totals
    return {
      name: 'd1_rows_read_spike',
      notifyOwner: true,
      status: rowsRead > warnThreshold ? 'issue' : 'ok',
      count: rowsRead,
      detail: `rowsRead=${rowsRead} rowsWritten=${rowsWritten} threshold=${warnThreshold}`,
      metrics: { rowsRead, rowsWritten, warnThreshold },
    }
  } catch (error) {
    return d1VolumeError(maskAddresses(String(error)))
  }
}
