"use client"

// Title: Timer
// Description: Stopwatch and countdown controls that share a single clock, so a page with many rows runs one interval.
import { useState, useSyncExternalStore } from "react"
import { Badge } from "@/registry-reui/bases/radix/reui/badge"
import { cn } from "cn"

import { Button } from "@/registry/bases/radix/ui/button"
import { IconPlaceholder } from "@/app/(create)/components/icon-placeholder"

/* -------------------------------------------------------------------------- */
/*                                 Shared clock                               */
/* -------------------------------------------------------------------------- */

/**
 * One module level clock for every timer on the page. The interval only
 * runs while at least one component is subscribed, so a table with 100
 * countdown rows still runs a single one second interval, and paused or
 * stopped timers do not subscribe at all.
 */
let sharedNow = Date.now()
let sharedInterval: ReturnType<typeof setInterval> | null = null
const sharedListeners = new Set<() => void>()

function subscribeSharedClock(listener: () => void) {
  sharedListeners.add(listener)
  if (sharedInterval === null) {
    sharedNow = Date.now()
    sharedInterval = setInterval(() => {
      sharedNow = Date.now()
      sharedListeners.forEach((notify) => notify())
    }, 1000)
  }
  return () => {
    sharedListeners.delete(listener)
    if (sharedListeners.size === 0 && sharedInterval !== null) {
      clearInterval(sharedInterval)
      sharedInterval = null
    }
  }
}

function getSharedNow() {
  return sharedNow
}

function subscribeNever() {
  return () => {}
}

/**
 * Current time in milliseconds, updated once per second from the shared
 * clock. Pass `false` to freeze the value and stay unsubscribed, for
 * paused countdowns and stopped stopwatches.
 */
function useSharedNow(enabled: boolean = true) {
  return useSyncExternalStore(
    enabled ? subscribeSharedClock : subscribeNever,
    getSharedNow,
    getSharedNow
  )
}

/* -------------------------------------------------------------------------- */
/*                                   Helpers                                  */
/* -------------------------------------------------------------------------- */

type TimerDate = Date | number | string

function toTime(value: TimerDate | null | undefined): number | null {
  if (value === null || value === undefined) return null
  const time =
    value instanceof Date ? value.getTime() : new Date(value).getTime()
  return Number.isNaN(time) ? null : time
}

function pad(value: number) {
  return String(value).padStart(2, "0")
}

/**
 * Formats a duration as `MM:SS`, or `HH:MM:SS` once it reaches an hour.
 * Negative values are clamped to zero.
 */
function formatDuration(durationMs: number) {
  const totalSeconds = Math.floor(Math.max(0, durationMs) / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return hours > 0
    ? `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
    : `${pad(minutes)}:${pad(seconds)}`
}

/**
 * Formats a duration in words, for example `2h 14m`, `45s` or `3d 2h`.
 * Only the two largest units are shown. Negative values are clamped.
 */
function formatDurationWords(durationMs: number) {
  const totalSeconds = Math.floor(Math.max(0, durationMs) / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  if (days > 0) return hours > 0 ? `${days}d ${hours}h` : `${days}d`
  if (hours > 0) return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`
  if (minutes > 0)
    return seconds > 0 ? `${minutes}m ${seconds}s` : `${minutes}m`
  return `${seconds}s`
}

/** ISO 8601 duration for the `dateTime` attribute of a `time` element. */
function toIsoDuration(durationMs: number) {
  const totalSeconds = Math.floor(Math.max(0, durationMs) / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return `PT${hours}H${minutes}M${seconds}S`
}

type CountdownState = "ok" | "warning" | "breached" | "paused"

function getCountdownState(
  remainingMs: number,
  warnBeforeMs: number,
  paused: boolean
): CountdownState {
  if (paused) return "paused"
  if (remainingMs <= 0) return "breached"
  if (remainingMs <= warnBeforeMs) return "warning"
  return "ok"
}

const countdownBadgeVariant = {
  ok: "success-light",
  warning: "warning-light",
  breached: "destructive-light",
  paused: "outline",
} as const

/* -------------------------------------------------------------------------- */
/*                                  Stopwatch                                 */
/* -------------------------------------------------------------------------- */

interface StopwatchProps extends Omit<
  React.ComponentProps<"div">,
  "onStart" | "onStop"
> {
  /** When the current run started. `null` shows the accumulated time only. */
  startedAt?: TimerDate | null
  /** Whether the stopwatch is currently running. */
  running?: boolean
  /** Time accumulated by earlier runs, in milliseconds. */
  elapsedMs?: number
  /** `compact` shows `MM:SS`, `full` shows words like `1h 23m`. */
  variant?: "compact" | "full"
  /** Show the start and stop button. Defaults to true when a handler is given. */
  showControls?: boolean
  onStart?: () => void
  onStop?: () => void
  /** Accessible name for the timer, for example a task title. */
  label?: string
}

function Stopwatch({
  startedAt,
  running = false,
  elapsedMs = 0,
  variant = "compact",
  showControls,
  onStart,
  onStop,
  label,
  className,
  ...props
}: StopwatchProps) {
  const now = useSharedNow(running)
  const startedTime = toTime(startedAt)

  // Freeze the displayed time at the moment the caller stops the run, so
  // the value does not keep growing while `running` is false.
  const [frozenElapsed, setFrozenElapsed] = useState<number | null>(null)
  const [wasRunning, setWasRunning] = useState(running)
  if (running !== wasRunning) {
    setWasRunning(running)
    setFrozenElapsed(
      !running && startedTime !== null
        ? elapsedMs + Math.max(0, now - startedTime)
        : null
    )
  }

  const elapsed =
    frozenElapsed ??
    elapsedMs +
      (startedTime !== null
        ? Math.max(0, (running ? now : startedTime) - startedTime)
        : 0)
  const display =
    variant === "full" ? formatDurationWords(elapsed) : formatDuration(elapsed)
  const controls = showControls ?? Boolean(onStart || onStop)

  return (
    <div
      data-slot="stopwatch"
      data-running={running}
      className={cn("inline-flex items-center gap-2", className)}
      {...props}
    >
      <time
        role="timer"
        dateTime={toIsoDuration(elapsed)}
        aria-label={
          label
            ? `${label}, ${formatDurationWords(elapsed)} elapsed${running ? ", running" : ""}`
            : `${formatDurationWords(elapsed)} elapsed${running ? ", running" : ""}`
        }
        className="font-mono text-sm tabular-nums"
      >
        {display}
      </time>
      {controls && (
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label={running ? "Stop timer" : "Start timer"}
          aria-pressed={running}
          onClick={running ? onStop : onStart}
        >
          {running ? (
            <IconPlaceholder
              lucide="SquareIcon"
              tabler="IconPlayerStop"
              hugeicons="SquareIcon"
              phosphor="SquareIcon"
              remixicon="RiStopCircleLine"
            />
          ) : (
            <IconPlaceholder
              lucide="PlayIcon"
              tabler="IconPlayerPlay"
              hugeicons="PlayIcon"
              phosphor="PlayIcon"
              remixicon="RiPlayLine"
            />
          )}
        </Button>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                  Countdown                                 */
/* -------------------------------------------------------------------------- */

interface CountdownProps extends React.ComponentProps<"span"> {
  /** Deadline the countdown runs towards. */
  dueAt: TimerDate
  /**
   * When the clock was paused, for example outside business hours. The
   * remaining time is frozen at this moment and no interval runs.
   */
  pausedAt?: TimerDate | null
  /** Remaining time at or below this many milliseconds shows a warning. */
  warnBeforeMs?: number
  /** Locale for the exact deadline in the tooltip. */
  locale?: string
  /** Accessible name prefix, for example a task title. */
  label?: string
}

function Countdown({
  dueAt,
  pausedAt,
  warnBeforeMs = 60 * 60 * 1000,
  locale,
  label,
  className,
  ...props
}: CountdownProps) {
  const dueTime = toTime(dueAt)
  const pausedTime = toTime(pausedAt)
  const paused = pausedTime !== null
  const now = useSharedNow(!paused)

  if (dueTime === null) {
    return null
  }

  const remaining = dueTime - (pausedTime ?? now)
  const state = getCountdownState(remaining, warnBeforeMs, paused)
  const exact = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(dueTime)

  const text = paused
    ? `Paused, ${formatDurationWords(remaining)} left`
    : remaining > 0
      ? `${formatDurationWords(remaining)} left`
      : `Overdue by ${formatDurationWords(-remaining)}`

  return (
    <Badge
      data-slot="countdown"
      data-state={state}
      variant={countdownBadgeVariant[state]}
      title={`Due ${exact}`}
      aria-label={
        label ? `${label}, ${text}, due ${exact}` : `${text}, due ${exact}`
      }
      className={cn("tabular-nums", className)}
      {...props}
    >
      <IconPlaceholder
        lucide="TimerIcon"
        tabler="IconClock"
        hugeicons="ClockIcon"
        phosphor="TimerIcon"
        remixicon="RiTimerLine"
      />
      <time dateTime={new Date(dueTime).toISOString()}>{text}</time>
    </Badge>
  )
}

export {
  Countdown,
  Stopwatch,
  formatDuration,
  formatDurationWords,
  getCountdownState,
  useSharedNow,
  type CountdownProps,
  type CountdownState,
  type StopwatchProps,
}
