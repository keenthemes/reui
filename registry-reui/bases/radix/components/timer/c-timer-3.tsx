"use client"

import { useState } from "react"
import { Countdown, Stopwatch } from "@/registry-reui/bases/radix/reui/timer"

const tasks = [
  "Review pull request",
  "Prepare release notes",
  "Reply to support ticket",
  "Update onboarding checklist",
  "Check production alerts",
]

export default function Pattern() {
  const [rows] = useState(() => {
    const now = Date.now()
    return tasks.map((task, index) => ({
      task,
      startedAt: now - (index + 1) * 7 * 60 * 1000,
      dueAt: now + (index + 1) * 45 * 60 * 1000,
    }))
  })

  return (
    <div className="w-full max-w-md divide-y rounded-lg border">
      {rows.map((row) => (
        <div
          key={row.task}
          className="flex items-center justify-between gap-4 px-4 py-3"
        >
          <span className="truncate text-sm">{row.task}</span>
          <span className="flex shrink-0 items-center gap-3">
            <Stopwatch
              label={row.task}
              startedAt={row.startedAt}
              running
              showControls={false}
            />
            <Countdown label={row.task} dueAt={row.dueAt} />
          </span>
        </div>
      ))}
    </div>
  )
}
